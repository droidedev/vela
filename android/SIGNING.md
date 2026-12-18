# Assinatura da VELA para Android

No Windows, configure o JDK 17 em `JAVA_HOME` e o SDK Android em `ANDROID_HOME`. Na pasta `android`, execute `.\sign-release.ps1`. O script usa o Gradle Wrapper. Para usar o Gradle 8.13 do PATH, execute `.\sign-release.ps1 -UseLocalGradle`.

O pacote para a Google Play fica em `app/build/outputs/bundle/release/app-release.aab`. O APK para instalação direta fica em `app/build/outputs/apk/release/app-release.apk`.

## Chave e backup

Na primeira execução, o script cria `%USERPROFILE%\.vela-android\vela-upload.p12` com o alias `vela-upload`. A senha aleatória de 48 bytes fica protegida pelo DPAPI do perfil atual em `password.dpapi`. As próximas compilações reutilizam a chave. O script interrompe a execução se encontrar um par incompleto.

Guarde uma cópia do arquivo P12 e registre a senha separadamente em um gerenciador de senhas antes de trocar de computador ou reinstalar o Windows. O arquivo DPAPI por si só é insuficiente para recuperar a senha em outra conta. Mantenha esses dados fora do repositório, de logs e de pacotes de distribuição.

Para recuperar a senha na conta original, execute em uma sessão local privada. O comando deixa o valor em `$senha` sem exibi-lo.

```powershell
if ($PSVersionTable.PSEdition -eq 'Desktop') { Add-Type -AssemblyName System.Security }
$arquivo = Join-Path $env:USERPROFILE '.vela-android\password.dpapi'
$dados = [Security.Cryptography.ProtectedData]::Unprotect([IO.File]::ReadAllBytes($arquivo), $null, 'CurrentUser')
$senha = [Convert]::ToBase64String($dados)
[Array]::Clear($dados, 0, $dados.Length)
```

Após guardar a senha, remova as variáveis com `Remove-Variable senha, dados` e feche a sessão.

Para usar uma chave existente ou restaurada, forneça `VELA_UPLOAD_STORE` com o caminho do arquivo e `VELA_UPLOAD_PASSWORD` pelo ambiente do processo. O alias deve ser `vela-upload`, com a mesma senha da chave e do arquivo. Nesse modo o script deixa o diretório pessoal intacto. Confira a impressão digital do certificado antes de enviar uma atualização.
