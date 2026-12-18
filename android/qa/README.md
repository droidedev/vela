# Como foi testada a VELA 1.0.0

## Ambiente

Emuladores Android oficiais do Google com Play Store, x86_64, sem contas pessoais. Pacote `app.vela.focus`, versão 1.0.0, código 1. Não há resultados de aparelhos físicos ou de canais do Play Console.

## Testes de lógica e de toque

Foram executados **24 testes JUnit** nas variantes debug e release (24 casos distintos). A tarefa `:app:lintRelease` terminou sem erros e com três avisos sobre a versão disponível do Gradle, o atributo de acessibilidade usado pelo Android 12 em diante e as variantes de ícone em XML e PNG.

O app auxiliar `app.vela.fixture` cria telas Android com seções filtráveis e controles que devem continuar funcionando. Os testes injetam toques via ADB e conferem, a partir de contadores do auxiliar, quais controles efetivamente receberam cada toque. Cada cenário de conteúdo tem uma contraprova em contexto de conversa. Alguns cenários também exercitam Stories e controles vizinhos.

| Rodada no Android 16 | Resultado | Dados |
|---|---|---|
| Português com identificadores | 44/44 | [JSON](evidence/tests36.json) |
| Modo Foco pausado, Instagram | 8/8 | [JSON](evidence/tests36paused.json) |
| Inglês sem identificadores | 44/44 | [JSON](evidence/tests36noid.json) |
| Alemão sem identificadores | 44/44 | [JSON](evidence/tests36de.json) |
| Regressão em português após revisão de privacidade | 44/44 | [JSON](evidence/tests36final.json) |

As rodadas acima ocorreram ao longo do desenvolvimento. A última repetiu os 22 bloqueios e as 22 contraprovas depois de reduzir a leitura de textos privados. As primeiras rodadas são evidência de desenvolvimento. Todas usaram a variante debug com a mesma lógica de reconhecimento da release e uma exceção na lista de pacotes unicamente para o auxiliar de teste. Elas **não** representam 22 verificações em versões oficiais das redes.

No Android 17, a primeira repetição passou em 40 dos 44 casos. Quatro falhas no YouTube mostraram que a presença de um botão permanente de busca, sozinha, não pode sinalizar uma consulta em andamento. A regra passou a reconhecer o campo de consulta ou o botão para limpar a busca. O teste unitário `aPersistentSearchButtonDoesNotImplyAnActiveQuery` cobre a regressão.

**Resultado final no Android 17** — [44 de 44 cenários aprovados](evidence/tests37release.json) com a correção aplicada. A compilação offline a partir do ZIP extraído também passou, incluindo a montagem dos dois APKs de desenvolvimento e os 24 testes unitários de release.

## Uso do YouTube oficial, sem conta

- Android 16, YouTube 19.17.42, APK assinado durante o desenvolvimento. A versão pré-instalada pediu atualização. Com o serviço ativo, o toque no [atalho de Shorts](evidence/demo-youtube.png) foi interceptado, a [busca](evidence/demo-search.png) abriu e a [pausa](evidence/demo-paused.png) devolveu o controle. A [revogação](evidence/demo-revoked.png) retirou a autorização. A [tela sintética](evidence/fixtureRelease.png) foi ignorada pela versão de distribuição.
- Android 17, YouTube 21.18.164, instalação gerada a partir do AAB final. O estado selecionado da aba Início também aparecia nas buscas. A nova regra reconhece a barra de consulta, protege o aviso de histórico e trata descrições de anúncios com rótulos extensos. Conferi o [atalho coberto com histórico desligado](evidence/yt37lock.png), [dados patrocinados visíveis](evidence/yt37search.png) e [rolagem dos resultados da consulta sailing](evidence/yt37resultsallowed4.png). O cadeado reapareceu ao sair da área patrocinada. Havia busca, mas nenhum feed inicial de recomendações personalizadas nesta sessão sem conta.
- Com Shorts desmarcado, foi possível abrir o reprodutor. Reativar o filtro e voltar ao YouTube mostrou a [cobertura do vídeo](evidence/yt37shortsfinal.png). **Voltar** retornou à [aba Inscrições](evidence/yt37back.png). A janela flutuante do Android, conhecida como picture-in-picture, permanece livre. A cobertura não pausa a mídia.
- Testei a VELA com [fonte a 140% e tela compacta](evidence/smallscreen.png), [rotação para paisagem](evidence/smallLandscape.png), lista de filtros, retorno por gesto, tema claro e noturno, recusa e concessão de acesso, pausa e revogação. As [cinco capturas da loja](../play/screenshots/) mostram o layout real da VELA.

A gravação de revisão foi feita com o APK assinado no Android 17 e tem 89 segundos. Inclui os dois caminhos de consentimento, a ativação real, o atalho bloqueado, a busca, a pausa e a desconexão. A gravação antecede o ajuste do botão de busca permanente, sem mudanças na interface ou nas permissões. Consulte o arquivo `play/VELA-acessibilidade.mp4` no kit completo.

## Pacote

Instalação local da última compilação no Android 17 conferida em dois formatos. A tela inicial abriu [pelo APK](evidence/apk37.png) e [pelo AAB instalado com bundletool](evidence/home37.png). Repeti o fluxo de ativação, o toque no atalho de Shorts, a consulta, a rolagem, a pausa da cobertura em conteúdo patrocinado e a revogação. O emulador foi encerrado sem o serviço ativo.

O [manifesto do AAB](evidence/bundle-manifest.xml) não contém pedidos de permissão de internet. A entrada `BIND_ACCESSIBILITY_SERVICE` protege o serviço para que o Android faça a conexão. A [assinatura do APK](evidence/apk-proof.txt) foi conferida com apksigner. O AAB foi verificado com jarsigner e [validado](evidence/valid-bundle.txt) com bundletool 1.18.3. A partir dele, foram gerados APKs com a chave local e a variante do aparelho foi instalada pelo bundletool no Android 17. O certificado de upload local é autoassinado. Consulte [os resultados JUnit](evidence/RulesTest-release.xml).

## Repetir os testes sintéticos

Use um emulador de teste sem contas pessoais. Execute na pasta `android`, com Python 3 e adb disponíveis. Altere o serial para o do emulador de teste.

```powershell
.\gradlew.bat :app:assembleDebug :fixture:assembleDebug
adb -s emulator-5580 install -r app/build/outputs/apk/debug/app-debug.apk
adb -s emulator-5580 install -r -t fixture/build/outputs/apk/debug/fixture-debug.apk
adb -s emulator-5580 shell am start -n app.vela.focus.debug/app.vela.focus.MainActivity
```

Na VELA Dev selecione todos os 22 filtros e ative o serviço nos ajustes. Deixe a tela desbloqueada. Use estes comandos com o Modo Foco ligado.

```powershell
python qa/exercise.py --serial emulator-5580 --lang pt
python qa/exercise.py --serial emulator-5580 --no-ids --lang en
python qa/exercise.py --serial emulator-5580 --no-ids --lang de
```

Pause o Modo Foco e rode a contraprova.

```powershell
python qa/exercise.py --serial emulator-5580 --paused --site instagram
```

## Limites e próximos testes

Instagram, TikTok, X, Facebook e Reddit tiveram telas sintéticas e testes de regras. Falta a validação em versões oficiais e em contas com feed personalizado. Também faltam vídeos relacionados, tela final e grupos de sugestões da busca em sessões reais compatíveis do YouTube. Os testes não cobrem todos os idiomas, versões Android, fabricantes e mudanças remotas de layout. Validar também em tela dividida e com outros serviços de acessibilidade antes de distribuir amplamente.
