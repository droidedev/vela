# VELA · Checklist de publicação no Google Play

Estas respostas refletem o código Android 1.0.0 (1). Confira o pacote de distribuição e os formulários vigentes antes do envio. As etapas externas dependem da conta de desenvolvedor e da análise do Google Play.

O kit contém [cinco capturas reais](screenshots/) em 1080 × 1920, [política de privacidade](privacidade.html), [ficha da loja](listing-pt-BR.md) e o arquivo **VELA-acessibilidade.mp4**. O vídeo de revisão acompanha o pacote completo, separado do ZIP de código. Ele demonstra a abertura e a recusa, o consentimento, a ativação no Android 17, o bloqueio do atalho Shorts no YouTube, a busca, a pausa e a revogação. A sessão do YouTube não tem conta e mantém o histórico desligado. Não usar esse vídeo como trailer de marketing. Hospedar o vídeo e a política em endereços acessíveis antes de preencher os formulários.

## 1. Conta, pacote e assinatura

- [ ] Conferir a identidade e os contatos públicos da conta no Play Console. Verificar a disponibilidade e o registro de `app.vela.focus` na conta correta. A disponibilidade desse identificador ainda depende de confirmação no Console. Consulte a [verificação do desenvolvedor Android](https://developer.android.com/developer-verification?hl=pt-br).
- [ ] Cadastrar **VELA** como aplicativo gratuito em português do Brasil. Categoria sugerida **Produtividade**. Confirmar os países e o público pretendido com a pessoa responsável pela publicação.
- [ ] Conferir `minSdk 26` (Android 8), `targetSdk 36` (Android 16), versão `1.0.0` e código `1`. Revalidar o [nível de API exigido](https://developer.android.com/google/play/requirements/target-sdk) e usar um código de versão inédito a cada novo pacote.
- [ ] Configurar a [assinatura do app pelo Google Play](https://developer.android.com/studio/publish/app-signing?hl=pt-br). Enviar o Android App Bundle de **release** assinado com a chave de upload. No projeto, a assinatura usa `VELA_UPLOAD_STORE`, `VELA_UPLOAD_PASSWORD` e o alias `vela-upload`. Manter credenciais e cópia de segurança da chave fora do repositório.
- [ ] Inspecionar o manifesto e as dependências do AAB final. Conferir se não há permissão de internet, identificador de publicidade, telemetria, telas de teste nem o sufixo `.debug`. Instalar a versão distribuída pelo canal de teste e conferir o funcionamento.

## 2. Ficha pública e privacidade

- [ ] Copiar os três campos de [listing-pt-BR.md](listing-pt-BR.md) separadamente e sem os títulos de seção. Manter a explicação da API e das limitações na descrição completa. Informar **droidedev@gmail.com** no campo de suporte. A [ficha da loja](https://support.google.com/googleplay/android-developer/answer/9859152?hl=pt-BR) admite até 30 caracteres no nome, 80 na descrição curta e 4.000 na completa.
- [ ] Usar [ícone](art/icon-512.png), [imagem de destaque](art/feature-1024x500.png) e [textos alternativos](art/alt-pt-BR.txt). Anexar pelo menos duas capturas reais do app. Preferir quatro verticais de 1080 × 1920 em PNG RGB sem transparência ou JPEG, mostrando a página inicial, a escolha de filtros, o aviso de acesso e o modo escuro. Ver [requisitos das imagens](https://support.google.com/googleplay/android-developer/answer/9866151?hl=pt-BR).
- [ ] Revisar o direito de uso das marcas, imagens e fontes. Conferir se a ficha e as capturas evitam sugerir vínculo com as redes sociais. Remover dados pessoais das imagens e do vídeo.
- [ ] Hospedar [privacidade.html](privacidade.html) em endereço HTTPS público e estável. Abrir em janela anônima e em celular, sem login, bloqueio regional, edição ou download obrigatório. Usar essa URL no Play Console. Uma cópia local ou página privada não atende à [política de dados do usuário](https://support.google.com/googleplay/android-developer/answer/10144311?hl=pt-BR).
- [ ] Conferir se **Ajustes → Privacidade e contato** contém o mesmo escopo de tratamento, retenção, exclusão e contato da política hospedada. Atualizar ambos se o funcionamento mudar.

## 3. Declaração da API de acessibilidade

A VELA usa `AccessibilityService` para aplicar filtros de foco. O Google analisa esse uso. Siga a [declaração para apps que não são ferramentas de acessibilidade](https://support.google.com/googleplay/android-developer/answer/10964491?hl=pt-BR) e as [restrições da API](https://support.google.com/googleplay/android-developer/answer/18977446?hl=pt-BR).

| Pergunta no Console | Resposta sugerida para esta versão |
| --- | --- |
| O app usa a API de acessibilidade? | Sim. O serviço é VELA · Modo Foco. |
| É uma ferramenta voltada a pessoas com deficiência? | Não. Manter `isAccessibilityTool=false`. |
| Por que precisa da API? | Marcar apenas **Funcionalidade do app**. |
| Há acesso a informações que podem ser pessoais? | Sim. O serviço pode ler textos curtos de elementos visíveis, inclusive nomes ou trechos de mensagens, localmente. |
| Há coleta ou compartilhamento de dados pessoais ou sensíveis por essa API? | Não, segundo as definições do Play para esta versão. O conteúdo é processado no dispositivo e não é repassado a terceiros. |
| Quais tipos de dados são coletados ou compartilhados pela API? | Não se aplica à resposta anterior. Se a pergunta for sobre **acesso**, descrever os dados efetivamente lidos. |
| Há aviso destacado e consentimento? | Conferir o fluxo abaixo e fornecer o link do vídeo demonstrativo. |

### Justificativa para o campo de texto

> A VELA cobre áreas selecionadas pelo usuário dentro de outros apps, como a aba de vídeos curtos. Saber apenas qual app está aberto ou por quanto tempo ele foi usado não revela quais elementos estão visíveis nem onde ficam. Após o consentimento e a ativação do serviço, a VELA verifica a janela ativa e lê a estrutura, posições, estados, rótulos e textos curtos nos apps com filtros habilitados. Regras locais identificam a região e exibem uma camada visível que impede toques nela. A camada é retirada ao trocar de app. O comando de voltar do Android só é solicitado quando a pessoa toca em Voltar. A VELA não automatiza cliques, navegação ou alterações de configuração. Não grava nem envia conteúdo da tela. A pessoa pode pausar os filtros e revogar o acesso.

### Roteiro do vídeo para revisão

- [ ] Começar em uma instalação limpa, sem o serviço já concedido. Abrir a VELA e mostrar **Ativar o bloqueio**.
- [ ] Exibir o aviso **Acesso à tela** por inteiro, rolando devagar. Mostrar o que é lido, a finalidade, o tratamento local e as duas escolhas. O aviso precisa vir antes da tela de autorização do Android e ser independente da política de privacidade.
- [ ] Tocar em **Agora não**. Mostrar que o bloqueio ficou inativo e que a configuração de filtros continua acessível.
- [ ] Reabrir o aviso, tocar em **Concordo e quero ativar** e mostrar a concessão manual em **Acessibilidade → VELA · Modo Foco**. Voltar à VELA e conferir o estado ativo.
- [ ] Mostrar um filtro em um app real compatível, por exemplo Shorts no YouTube. Demonstrar a mesma tela com o filtro ligado e pausado. Se houver botão **Voltar**, mostrar que só é acionado pelo toque da pessoa.
- [ ] Mostrar como desligar o serviço em **Ajustes → Desconectar VELA**. Usar legendas ou narração se a função não ficar evidente. Conferir se não há dados pessoais na gravação.
- [ ] Fornecer um link de vídeo que a equipe de revisão consiga abrir sem solicitar acesso. Testar o link em janela anônima. Uma demonstração com telas simuladas não comprova o funcionamento nas plataformas reais.

## 4. Segurança dos dados e conteúdo

As respostas valem se todas as versões ativas e os componentes do pacote mantiverem o comportamento descrito. Segundo o [guia de Segurança dos dados](https://support.google.com/googleplay/android-developer/answer/10787469?hl=pt-BR), processamento exclusivamente local fica fora de coleta. Compartilhamento inclui repasse de dados para terceiros até no mesmo aparelho.

- [ ] **Coleta ou compartilhamento de dados exigidos** — Não. Não há envio do conteúdo da tela, do app ativo ou das preferências para servidores, outros aplicativos ou SDKs. Ao tocar em **Escrever para a VELA**, o usuário abre o próprio cliente de e-mail apenas com o endereço de destino. Verificar que o pacote final não anexa diagnósticos.
- [ ] **Cadastro e exclusão de conta** — A VELA não cria contas. As escolhas ficam no armazenamento privado do app e podem ser apagadas limpando os dados ou desinstalando. Não declarar recursos de exclusão de conta, certificações ou criptografia de tráfego que não existam.
- [ ] **Anúncios e ID de publicidade** — Não exibe publicidade própria ou de terceiros e não usa o identificador de publicidade.
- [ ] **Acesso ao app** — A VELA dispensa credenciais, pagamento e assinatura. Informar o caminho de ativação acima e uma tela reproduzível de app compatível que funcione sem login. Se algum teste exigir acesso restrito, providenciar instruções e recursos para revisão antes de enviar.
- [ ] **Classificação e público** — Responder ao questionário de classificação com a experiência real e confirmar as faixas etárias pretendidas. Não presumir uma classificação ou declarar finalidade médica, de controle parental ou de apoio a deficiências.

## 5. Validação e lançamento

- [ ] Registrar versões, idiomas e aparelhos usados nos testes de Instagram, YouTube, TikTok, X, Facebook e Reddit. Verificar cada filtro, inclusive Stories, busca, mensagens, troca de aplicativo, rotação, tela dividida e retomada após pausa. Ajustar as promessas públicas aos resultados.
- [ ] Checar que as coberturas não interceptam avisos do sistema, autenticação, controles de segurança ou publicidade de outros aplicativos. Corrigir interferências ou desativar filtros afetados antes de enviar. Consultar a política de [abuso de dispositivos e redes](https://support.google.com/googleplay/android-developer/answer/16559646?hl=pt-BR).
- [ ] Confirmar que recusar, pausar, desconectar e desinstalar funcionam. A cobertura não interrompe a reprodução nem silencia vídeos e pode variar conforme o idioma, a versão e o layout.
- [ ] Se a conta for pessoal e criada após 13 de novembro de 2023, cumprir o [teste fechado exigido](https://support.google.com/googleplay/android-developer/answer/14151465?hl=pt-BR) com pelo menos 12 testadores inscritos por ao menos 14 dias consecutivos antes de pedir acesso à produção. Registrar o retorno dos participantes e as correções feitas.
- [ ] Revisar as pendências do Console e as declarações do pacote final. Solicitar acesso à produção quando aplicável e acompanhar a análise do app e da API. O envio não garante aprovação.
