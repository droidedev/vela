# VELA para Chrome · 0.1.4

Use o [item existente da VELA](https://chrome.google.com/webstore/devconsole/26fd2062-43f2-49bc-aed8-38d5a48814e4/fjlebeoedcoeigbfgjfoepkmklofiebb/edit/listing) na categoria Redes sociais. Os seis idiomas fazem parte do mesmo pacote `VELA-0.1.4.zip`. A [ficha em inglês](listing-en.md) inclui justificativas de permissões e instruções para a equipe de revisão.

## Ficha da loja em seis idiomas

1. Na seção **Pacote**, confira se o rascunho corresponde à versão 0.1.4. O Chrome lê o resumo de cada idioma no campo `extensionDescription` de `extension/_locales/<idioma>/messages.json`, indicado pelo [manifesto](../../extension/manifest.json).
2. Em **Detalhes do app**, selecione um idioma, cole o conteúdo do arquivo de texto correspondente na descrição detalhada e carregue as duas capturas desse idioma na ordem abaixo. Use o mesmo [ícone de 128 × 128 px](icone-128.png) em toda a ficha.
3. Salve o rascunho e confira cada idioma antes de enviar o item para análise. O seletor de idioma da extensão só altera a interface da VELA. Os textos e as imagens da loja são configurados no [painel do desenvolvedor](https://developer.chrome.com/docs/webstore/cws-dashboard-listing#localize-your-listing).

| Idioma | Código | Descrição para colar | Capturas de 1280 × 800 px | Política local |
| --- | --- | --- | --- | --- |
| Português do Brasil | `pt_BR` | [Texto](description-pt_BR.txt) | [1. Modo Foco](pt_BR/01-focus-mode.png) · [2. Filtros](pt_BR/02-filters.png) | [PT-BR](../../vela-privacidade/dist/index.html) |
| Inglês | `en` | [Texto](description-en.txt) | [1. Focus Mode](en/01-focus-mode.png) · [2. Filters](en/02-filters.png) | [EN](../../vela-privacidade/dist/en/index.html) |
| Espanhol | `es` | [Texto](description-es.txt) | [1. Modo de concentración](es/01-focus-mode.png) · [2. Filtros](es/02-filters.png) | [ES](../../vela-privacidade/dist/es/index.html) |
| Italiano | `it` | [Texto](description-it.txt) | [1. Modalità concentrazione](it/01-focus-mode.png) · [2. Filtri](it/02-filters.png) | [IT](../../vela-privacidade/dist/it/index.html) |
| Francês | `fr` | [Texto](description-fr.txt) | [1. Mode concentration](fr/01-focus-mode.png) · [2. Filtres](fr/02-filters.png) | [FR](../../vela-privacidade/dist/fr/index.html) |
| Alemão | `de` | [Texto](description-de.txt) | [1. Fokusmodus](de/01-focus-mode.png) · [2. Filter](de/02-filters.png) | [DE](../../vela-privacidade/dist/de/index.html) |

## Privacidade e permissões

### Finalidade única

A VELA permite que a pessoa escolha quais feeds, recomendações e vídeos curtos ocultar em cada rede social compatível no Chrome.

### Armazenamento local

A VELA usa `chrome.storage.local` para manter as preferências entre sessões. Isso inclui os filtros de cada site, o Modo Foco, o idioma, o tema, a animação e a abertura automática dos controles do site atual. As preferências ficam no perfil local do Chrome.

### Acesso aos sites

Os scripts de conteúdo consultam o endereço, a estrutura, os textos e os links das páginas compatíveis do Instagram, YouTube, TikTok, X (incluindo Twitter), Facebook e Reddit. Assim a VELA reconhece as seções selecionadas, oculta novos itens à medida que a página muda e pausa a reprodução em áreas bloqueadas. O painel pode perguntar ao script da aba ativa qual rede está aberta para exibir os controles correspondentes.

### Processamento de dados

O processamento ocorre no navegador. A VELA não coleta dados pessoais, não grava o histórico de navegação e não envia conteúdo das páginas, dados de navegação ou preferências para nós ou para terceiros. Todo o código e todas as traduções da extensão estão no pacote.

Os seis textos da política estão preparados em [vela-privacidade/dist](../../vela-privacidade/dist/). A publicação desse diretório é separada do envio da extensão. Antes do envio, confira se a [página pública da política](https://vela-privacidade.balmy-hill-6634.chatgpt.site/) mostra a versão 0.1.4 e se os links para os outros cinco idiomas funcionam. Use esse endereço no campo **URL da política de privacidade**.

Revise as declarações sobre o acesso local a conteúdo de sites conforme as [orientações de privacidade](https://developer.chrome.com/docs/webstore/cws-dashboard-privacy) e a [FAQ sobre dados locais](https://developer.chrome.com/docs/webstore/program-policies/user-data-faq).

## Verificação antes do envio

- Abra a VELA em uma nova aba. Em uma instalação sem preferências salvas, o Modo Foco começa com oito filtros ativos no Instagram e no YouTube.
- Em **Configurações**, selecione um idioma diferente do usado pelo Chrome. Confira os filtros, os botões e as mensagens de bloqueio. Reabra o painel para verificar se a escolha foi salva. Volte a **Automático** para seguir o idioma do navegador. A VELA usa inglês quando o idioma do Chrome não é compatível.
- Acesse [YouTube Shorts](https://www.youtube.com/shorts/). Desative e reative o filtro de Shorts para verificar se a tela de bloqueio desaparece e volta. Pause e retome o Modo Foco para confirmar que as escolhas foram preservadas.
- Confira a distribuição gratuita e pública nas regiões desejadas e a opção de publicação automática ou manual após a aprovação. Consulte o [guia de envio](https://developer.chrome.com/docs/webstore/publish) e as [opções de visibilidade](https://developer.chrome.com/docs/webstore/cws-dashboard-distribution).
