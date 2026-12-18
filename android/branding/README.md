# Arte da VELA para Android

Os recursos finais estão em `app/src/main/res`. O Gradle usa os arquivos diretamente. O ícone segue a versão Reflexo de 32 pixels e a faixa do Modo Foco usa os dois panoramas originais da extensão.

## Recriar as artes

O pacote Android inclui as [imagens de origem e os créditos](source/README.md) e as fontes em `app/src/main/res/font`. É possível recriar as artes usando somente este projeto. A compilação do aplicativo usa os recursos já gerados e dispensa Node.js.

Para recriar as imagens, abra a pasta `branding` com Node.js 20.9 ou posterior e npm. Prepare as dependências uma vez, com conexão à internet.

```sh
npm install
npx playwright install chromium
```

Depois, execute `npm run build` nessa mesma pasta. Com as dependências instaladas, os geradores podem funcionar offline.

- `node assets.cjs` gera os recursos do app e o ícone da loja.
- `node store.cjs` verifica as três fontes e produz a imagem de destaque e os textos alternativos em português, em `play/art`.

O pacote fixa as versões de sharp e Playwright. A referência foi gerada no Windows com Node.js 24.22.3 e o Chromium do Playwright. A rasterização de texto pode variar entre sistemas operacionais.

O ícone adaptativo em `mipmap-anydpi/ic_launcher.xml` separa o barco da paisagem. O Android aplica sua própria máscara sobre a área central. A camada monocromática fornece uma silhueta para ícones temáticos a partir do Android 13 em aparelhos compatíveis. A [documentação de ícones adaptativos](https://developer.android.com/develop/ui/compose/system/icon_design_adaptive) descreve a área central de segurança.

Para a ficha da Google Play, `icon-512.png` usa a imagem quadrada até a borda, em PNG de 32 bits. A arte `feature-1024x500.png` usa RGB de 24 bits. Os geradores conferem essas medidas conforme as [diretrizes da loja](https://support.google.com/googleplay/android-developer/answer/9866151?hl=pt-BR).

## Fontes

Os arquivos TTF e as licenças de `app/src/main/assets/licenses` foram conferidos byte a byte com a mesma revisão do Google Fonts.

| Arquivo | Origem | Licença incluída |
|---|---|---|
| `pixel.ttf` | [Pixelify Sans](https://github.com/google/fonts/tree/99c71a05dd6b9e1224bd42d3ecef52ad91f72f65/ofl/pixelifysans) | `pixelifysans.txt` |
| `dm.ttf` | [DM Sans](https://github.com/google/fonts/tree/99c71a05dd6b9e1224bd42d3ecef52ad91f72f65/ofl/dmsans) | `dmsans.txt` |
| `mono.ttf` | [IBM Plex Mono Regular](https://github.com/google/fonts/tree/99c71a05dd6b9e1224bd42d3ecef52ad91f72f65/ofl/ibmplexmono) | `ibmplexmono.txt` |
