# VELA para Chrome · Ficha sugerida

Esta é uma versão de referência em português. A [ficha da loja em inglês](listing-en.md) acompanha o [pacote 0.1.3](../../VELA-0.1.3.zip). Atualize o [item existente da VELA](https://chrome.google.com/webstore/devconsole/26fd2062-43f2-49bc-aed8-38d5a48814e4/fjlebeoedcoeigbfgjfoepkmklofiebb/edit/listing). O resumo vem do manifesto do pacote. A descrição completa fica no painel da loja.

## Resumo em português

Oculte Reels, Shorts e recomendações em seis redes sociais. Grátis para sempre. Sem anúncios. Não coletamos seus dados.

## Descrição para a loja

Confira suas mensagens e veja os Stories do Instagram mesmo com o feed oculto. No YouTube, navegue pelas suas inscrições sem passar pelos Shorts. Você escolhe o que aparece em cada rede social.

O que você pode ocultar

• Instagram e Facebook — Reels, publicações sugeridas e feed inicial
• YouTube — Shorts, vídeos relacionados e recomendações da página inicial
• TikTok e X — feed Para você e contas sugeridas
• Reddit — r/popular, r/all e sugestões de comunidades

Como começar

Os filtros do Instagram e do YouTube vêm ativados. Clique no ícone da VELA no Chrome para ajustar cada filtro ou ativar outra rede. Desligue o Modo foco para pausar todos os filtros sem perder suas escolhas.

Sua privacidade

A VELA aplica os filtros no seu navegador. Ela analisa o endereço e o conteúdo das páginas compatíveis para encontrar o que você decidiu ocultar. Só as suas preferências ficam salvas no perfil local do Chrome.

Não coletamos nem vendemos seus dados. A VELA não guarda seu histórico de navegação nem envia seus dados para nós ou para terceiros.

A VELA tem código aberto e é grátis para sempre. Sem anúncios, rastreamento ou assinatura. Você não precisa criar uma conta na VELA.

## Imagens

Para a ficha em português do Brasil, use [ícone](icone-128.png), [captura 1](01-modo-foco.png) e [captura 2](02-filtros.png). A [documentação da loja](https://developer.chrome.com/docs/webstore/cws-dashboard-listing) detalha os campos.

## Privacidade

### Finalidade única

Permitir que a pessoa oculte, por site, seções de recomendação, feeds e vídeos curtos que não quer ver nas redes sociais compatíveis.

### Justificativa de storage

O chrome.storage.local mantém o estado do Modo foco, as escolhas de filtros de cada site e as preferências de interface neste navegador entre sessões.

### Justificativa de acesso aos sites

Os scripts de conteúdo precisam acessar as páginas compatíveis do Instagram, YouTube, TikTok, X (incluindo Twitter), Facebook e Reddit para reconhecer a seção aberta, ocultar elementos selecionados e pausar a mídia coberta pela extensão. Eles acompanham mudanças na página para aplicar os filtros a itens que aparecem durante a navegação. O painel pode identificar a rede aberta para mostrar seus controles.

### Código remoto

Todo o código executado pela versão 0.1.3 está incluído no ZIP.

### Dados e política

Revise as definições do formulário para conteúdo de sites e atividade de navegação. A extensão processa localmente a URL da página compatível, elementos, textos, links e eventos de mídia para aplicar os filtros. Não grava um histórico nem transmite esses dados ao desenvolvedor ou a terceiros. Armazena localmente as preferências de uso.

No campo **URL da política de privacidade**, informe [https://vela-privacidade.balmy-hill-6634.chatgpt.site/](https://vela-privacidade.balmy-hill-6634.chatgpt.site/).

O [texto da versão 0.1.2](privacidade.html) está publicado em uma [página independente](../../vela-privacidade/dist/index.html). Use o campo de contato do desenvolvedor para um e-mail que você acompanha. Confirme as declarações do formulário de acordo com a versão que estiver enviando. Consulte as [orientações de privacidade](https://developer.chrome.com/docs/webstore/cws-dashboard-privacy) e a [FAQ de dados locais](https://developer.chrome.com/docs/webstore/program-policies/user-data-faq).

## Instruções sugeridas para o revisor

1. Abra uma nova aba do Chrome e clique no ícone da VELA no menu Extensões. Na configuração inicial, o Modo foco está ativo e há oito filtros ligados em dois sites.
2. Acesse https://www.youtube.com/shorts/ e verifique se a VELA cobre a área bloqueada. Aceite ou recuse o aviso de cookies do site se aparecer.
3. Clique no ícone da VELA. Nos controles do YouTube, desative o filtro Shorts. A tela de bloqueio deve desaparecer. Ative novamente o filtro para comparar.
4. Clique em Aplicativos para voltar à lista. Desligue e religue o Modo foco e verifique se os filtros individuais foram preservados.

A VELA não exige cadastro. Alguns sites podem pedir acesso a uma conta própria para exibir determinadas áreas.

## Distribuição

Escolha **Public** para que a VELA apareça nas buscas ou **Unlisted** para distribuí-la a quem tiver o link. Defina os países desejados. Em **Submit for review**, confira se quer publicar automaticamente após aprovação ou fazer a publicação manualmente. Consulte o [guia de envio](https://developer.chrome.com/docs/webstore/publish) e as [opções de visibilidade](https://developer.chrome.com/docs/webstore/cws-dashboard-distribution).
