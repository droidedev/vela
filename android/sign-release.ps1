#requires -Version 5.1
[CmdletBinding()]
param([switch]$UseLocalGradle)

$ErrorActionPreference = 'Stop'
if ($env:OS -ne 'Windows_NT') { throw 'Use o PowerShell no Windows para assinar com DPAPI.' }
if (-not $env:JAVA_HOME) { throw 'Defina JAVA_HOME com o caminho do JDK 17.' }
$keytool = Join-Path $env:JAVA_HOME 'bin\keytool.exe'
if (-not (Test-Path -LiteralPath $keytool -PathType Leaf)) { throw 'keytool.exe ausente no JDK.' }
$gradle = if ($UseLocalGradle) {
    (Get-Command gradle -CommandType Application -ErrorAction Stop | Select-Object -First 1).Source
} else {
    (Get-Item -LiteralPath (Join-Path $PSScriptRoot 'gradlew.bat')).FullName
}

$originalStore = $env:VELA_UPLOAD_STORE
$originalPassword = $env:VELA_UPLOAD_PASSWORD
if ([bool]$originalStore -xor [bool]$originalPassword) {
    throw 'Forneca VELA_UPLOAD_STORE e VELA_UPLOAD_PASSWORD em conjunto.'
}

function Assert-VelaPrivatePath([string]$Path, [string]$UserSid) {
    $item = Get-Item -LiteralPath $Path -Force
    if ($item.Attributes -band [IO.FileAttributes]::ReparsePoint) {
        throw "Caminho redirecionado recusado em $Path"
    }
    $acl = Get-Acl -LiteralPath $Path
    $other = $acl.GetAccessRules($true, $true, [Security.Principal.SecurityIdentifier]) |
        Where-Object { $_.AccessControlType -eq 'Allow' -and $_.IdentityReference.Value -ne $UserSid }
    if ($other) { throw "Restrinja o acesso a conta atual antes de usar $Path" }
}

try {
    if ($originalStore) {
        if (-not (Test-Path -LiteralPath $originalStore -PathType Leaf)) {
            throw 'O arquivo indicado por VELA_UPLOAD_STORE nao existe.'
        }
        $env:VELA_UPLOAD_STORE = (Get-Item -LiteralPath $originalStore).FullName
    } else {
        if ($PSVersionTable.PSEdition -eq 'Desktop') { Add-Type -AssemblyName System.Security }
        $scope = [Security.Cryptography.DataProtectionScope]::CurrentUser
        $sid = [Security.Principal.WindowsIdentity]::GetCurrent().User
        $dir = [IO.DirectoryInfo]::new((Join-Path $env:USERPROFILE '.vela-android'))
        if (-not $dir.Exists) {
            # Set the ACL at creation, before writing any sensitive material.
            $acl = [Security.AccessControl.DirectorySecurity]::new()
            $acl.SetOwner($sid)
            $acl.SetAccessRuleProtection($true, $false)
            $acl.AddAccessRule([Security.AccessControl.FileSystemAccessRule]::new(
                $sid, 'FullControl', 'ContainerInherit, ObjectInherit', 'None', 'Allow'))
            if ($PSVersionTable.PSEdition -eq 'Desktop') { $dir.Create($acl) }
            else { [IO.FileSystemAclExtensions]::Create($dir, $acl) }
        }
        Assert-VelaPrivatePath $dir.FullName $sid.Value
        $store = Join-Path $dir.FullName 'vela-upload.p12'
        $blob = Join-Path $dir.FullName 'password.dpapi'
        $env:VELA_UPLOAD_STORE = $store
        $newKey = -not (Test-Path -LiteralPath $store)
        if ($newKey) {
            if (Get-ChildItem -LiteralPath $dir.FullName -Force) {
                throw 'Diretorio de chaves incompleto ou ocupado. Verifique o backup antes de prosseguir.'
            }
            $bytes = [byte[]]::new(48)
            $rng = [Security.Cryptography.RandomNumberGenerator]::Create()
            try { $rng.GetBytes($bytes) } finally { $rng.Dispose() }
            $sealed = [Security.Cryptography.ProtectedData]::Protect($bytes, $null, $scope)
            $file = [IO.File]::Open($blob, 'CreateNew', 'Write', 'None')
            try { $file.Write($sealed, 0, $sealed.Length) } finally { $file.Dispose() }
        } else {
            Assert-VelaPrivatePath $store $sid.Value
            Assert-VelaPrivatePath $blob $sid.Value
            $bytes = [Security.Cryptography.ProtectedData]::Unprotect([IO.File]::ReadAllBytes($blob), $null, $scope)
        }
        $env:VELA_UPLOAD_PASSWORD = [Convert]::ToBase64String($bytes)
        [Array]::Clear($bytes, 0, $bytes.Length)
        if ($newKey) {
            # Never open an existing keystore for writing, even after an interrupted build.
            $staged = Join-Path $dir.FullName ('pending-' + [Guid]::NewGuid().ToString('N') + '.p12')
            $options = @('-genkeypair', '-noprompt', '-keystore', $staged, '-storetype', 'PKCS12',
                '-alias', 'vela-upload', '-dname', 'CN=VELA Android Upload', '-validity', '12000',
                '-keyalg', 'RSA', '-keysize', '4096', '-sigalg', 'SHA256withRSA',
                '-storepass:env', 'VELA_UPLOAD_PASSWORD', '-keypass:env', 'VELA_UPLOAD_PASSWORD')
            & $keytool @options
            if ($LASTEXITCODE -ne 0) { throw 'Falha ao criar a chave de upload.' }
            [IO.File]::Move($staged, $store)
            Assert-VelaPrivatePath $store $sid.Value
        }
    }
    & $keytool -list -keystore $env:VELA_UPLOAD_STORE -alias vela-upload '-storepass:env' VELA_UPLOAD_PASSWORD
    if ($LASTEXITCODE -ne 0) { throw 'Falha ao verificar a chave vela-upload.' }
    Push-Location -LiteralPath $PSScriptRoot
    try {
        & $gradle --no-daemon --no-scan --no-configuration-cache --no-build-cache --console=plain :app:bundleRelease :app:assembleRelease
        if ($LASTEXITCODE -ne 0) { throw 'Falha ao compilar a versao assinada.' }
        Get-Item -LiteralPath 'app/build/outputs/bundle/release/app-release.aab', 'app/build/outputs/apk/release/app-release.apk' |
            Select-Object FullName, Length
    } finally { Pop-Location }
} finally {
    $env:VELA_UPLOAD_PASSWORD = $originalPassword
    $env:VELA_UPLOAD_STORE = $originalStore
}
