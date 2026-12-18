# VELA para Android

**Navegue livremente.** A VELA cobre áreas que você escolher nos aplicativos Android. É gratuita, sem anúncios da VELA, cadastro, assinatura ou limite de uso. Código sob [licença MIT](LICENSE).

## Instalar e experimentar

1. Abra `VELA-1.0.0.apk` no Android 8 ou posterior. O arquivo `.aab` serve para a Play Store.
2. Toque no nome de um aplicativo para escolher filtros. As chaves à direita pausam cada aplicativo e preservam a seleção.
3. Toque em **Ativar o bloqueio**. Leia a explicação sobre o acesso à tela. A opção **Agora não** permite continuar configurando os filtros sem ativar o serviço.
4. Se concordar, selecione **Concordo e quero ativar**. Nos ajustes do Android, abra **Acessibilidade → VELA · Modo Foco** e confirme. Alguns aparelhos agrupam serviços em **Apps instalados**.
5. Abra o YouTube. Se o controle de Shorts estiver reconhecível, um cadeado o cobre. A busca deve continuar disponível. Pause o **Modo Foco** na paisagem da VELA e confira a diferença.
6. Para remover o acesso, entre na engrenagem e toque em **Desconectar VELA**. Também é possível desligar o serviço no Android.

O Android pode restringir o acesso em instalações fora da loja. Acessibilidade dá acesso a informações sensíveis. Confira a origem do APK e a [orientação do Android](https://support.google.com/android/answer/12623953?hl=pt-BR). Caso prefira, use um canal de teste da Play Store quando disponível. A versão da loja poderá usar outra chave e exigir desinstalar o APK local antes da troca. Isso remove as preferências.

## O que pode ser filtrado

| Aplicativo | Opções |
|---|---|
| Instagram | Reels, Explorar, sugestões, feed abaixo dos Stories |
| YouTube | Shorts, página inicial, relacionados, tela final, sugestões na busca |
| TikTok | Para você, Explorar, contas sugeridas |
| X | Para você, assuntos do momento, quem seguir, Explorar |
| Facebook | Reels, sugestões, feed inicial |
| Reddit | Popular e Todos, comunidades sugeridas, feed inicial |

Instagram e YouTube começam com oito filtros selecionados ao todo. O bloqueio depende do consentimento e da ativação no Android. A interface da VELA está em português do Brasil. As regras reconhecem identificadores e alguns rótulos em português, inglês e alemão.

## Como a VELA funciona

- `FocusService` acompanha eventos de acessibilidade dos pacotes selecionados, analisa controles em memória e confere a janela ativa. O serviço ignora campos editáveis e senhas. Textos curtos visíveis podem conter dados pessoais. O app não tem permissão de internet, não grava a tela e não envia conteúdo. Armazena somente as preferências. Veja a [política de privacidade](play/privacidade.html).
- `Rules` combina o contexto da aba, posição, nomes de controles e organização da tela. A análise tenta preservar Stories, conversas, pesquisa, reprodução e áreas escolhidas pelo usuário. Se reconhecer anúncios, avisos sensíveis ou uma leitura que exceda os limites de processamento, deixa a tela livre nessa leitura.
- `Shields` cobre as áreas reconhecidas com janelas de acessibilidade visíveis e recebe os toques nelas. **Voltar** é uma ação do sistema acionada pela pessoa. **Ajustar** abre as opções do app correspondente.
- A VELA não modifica o algoritmo ou o tráfego das plataformas. Pode haver conteúdo visível antes da detecção e reprodução de vídeo ou som sob a cobertura. Versões, idiomas, telas divididas, anúncios, conteúdo sem rótulo ou mudanças das redes podem impedir o reconhecimento ou cobrir a área errada. Pause o filtro afetado e reporte o nome do app, versão, idioma e tela a **droidedev@gmail.com**. Evite dados pessoais.

## Desenvolvimento

Projeto nativo em Java 17 e Views. Sem bibliotecas externas de execução. Abra esta pasta no Android Studio ou configure `JAVA_HOME` para um JDK 17 e `ANDROID_HOME` para um SDK com a plataforma 36, Build Tools 35.0.0 e 36.0.0 e Platform Tools. O Gradle Wrapper usa 8.13 e o plugin Android usa 8.13.2.

```powershell
.\gradlew.bat :app:assembleDebug :app:testDebugUnitTest :app:testReleaseUnitTest :app:lintRelease :fixture:assembleDebug
```

A versão de desenvolvimento (`app.vela.focus.debug`) aceita o app auxiliar `fixture` apenas para reproduzir testes nativos. A versão final (`app.vela.focus`, versão 1.0.0, código 1) ignora esse pacote. O app auxiliar é separado e nunca é parte do AAB.

No Windows usado para preparar o kit, as ferramentas foram instaladas de forma portátil. Os comandos abaixo configuram apenas a sessão do PowerShell atual e reutilizam o Gradle e o cache locais.

```powershell
$tools = Join-Path $env:LOCALAPPDATA 'VELA-Android'
$env:JAVA_HOME = Join-Path $tools 'jdk'
$env:ANDROID_HOME = Join-Path $tools 'sdk'
$env:ANDROID_AVD_HOME = Join-Path $tools 'avd'
$env:GRADLE_USER_HOME = Join-Path $tools 'gradle-cache'
$env:Path = "$env:JAVA_HOME\bin;$tools\gradle-8.13\bin;$env:ANDROID_HOME\platform-tools;$env:ANDROID_HOME\emulator;$env:Path"
gradle :app:testReleaseUnitTest :app:lintRelease
```

Consulte [testes e limitações](qa/README.md), [assinatura e cópia de segurança](SIGNING.md), [fontes e ilustrações](branding/README.md) e [envio ao Google Play](play/submission.md). As fontes incluem suas licenças em `app/src/main/assets/licenses/`. Marcas de terceiros pertencem aos respectivos titulares.

Antes de publicar, faça a validação em versões reais das redes, hospede a política e o vídeo em URLs acessíveis e preencha as declarações no Play Console. Nenhuma publicação é feita pelo script de assinatura.
