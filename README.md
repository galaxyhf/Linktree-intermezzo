# Trio Intermezzo

Página estática com links do trio. A interface usa HTML, CSS, JavaScript e SVG, com conteúdo em JSON.

## Executar localmente

Na raiz do projeto, inicie um servidor estático.

```sh
python -m http.server 8000
```

No Windows, também é possível usar `py -m http.server 8000` quando o lançador `py` estiver instalado. Acesse [localhost:8000](http://localhost:8000). Via `file://`, navegadores podem bloquear o carregamento dos arquivos JSON.

## Atualizar a página

- Edite [data/config.json](data/config.json) para alterar o nome, a descrição, o logo e o rodapé. O campo `namePrefix` é opcional e coloca a primeira parte do nome em uma linha própria. Use `footer.visible: false` para ocultar o rodapé. A arte atual tem texto repetido no título, por isso recebe `alt` vazio.
- Ajuste cores, tipografia e espaçamento nas variáveis no início de [css/style.css](css/style.css). A imagem de compartilhamento fica em `assets/images/compartilhamento.jpg`.
- Substitua `assets/documents/portfolio-trio-intermezzo.pdf` para atualizar o portfólio. Se usar outro nome, atualize a propriedade `url` do item `portfolio`.
- Edite [data/links.json](data/links.json) para inserir, remover ou desativar links. Preencha a `url` do item `instagram` quando tiver o endereço do perfil.

| Campo | Uso |
|---|---|
| `id` | Identificador único de cada item |
| `title` e `description` | Título e descrição opcional |
| `url` | Destino HTTP, HTTPS ou caminho relativo. Vazio exibe “Em breve”. |
| `icon` | `document`, `whatsapp`, `instagram` ou `link`. Ícones desconhecidos usam o ícone de link. |
| `active` | Use `false` para ocultar o item |
| `order` | Ordem numérica crescente. As categorias seguem a posição do primeiro item de cada grupo. |
| `featured` | Use `true` para destacar um link com destino configurado |
| `category` | Nome opcional para agrupar links |
| `target` | `_blank` para nova aba ou `_self` para a mesma aba |
| `message` | Mensagem opcional preenchida automaticamente em links `wa.me` |

## Publicar

Use a raiz do projeto como pasta pública. Os caminhos da página também funcionam em um subdiretório.

- **Cloudflare Pages** · Importe o repositório no Pages, use a raiz como pasta de saída e defina `exit 0` como comando de build. [Guia de HTML estático](https://developers.cloudflare.com/pages/framework-guides/deploy-anything/)
- **Vercel** · Importe o repositório com o preset **Other**. Ative **Override** em **Build Command** e deixe o campo vazio. A raiz do projeto é a saída padrão neste caso. [Configuração de build](https://vercel.com/docs/builds/configure-a-build#skip-build-step)
- **GitHub Pages** · Em **Settings → Pages**, selecione **Deploy from a branch** e escolha **main** com a pasta **/ (root)**. O arquivo `.nojekyll` permite publicar o conteúdo estático diretamente. [Configuração da origem de publicação](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

Quando souber a URL pública, insira o endereço completo da página em `og:url` e um link canônico em `index.html`. Preencha `og:image` e `twitter:image` com a URL HTTPS completa de `assets/images/compartilhamento.jpg`, incluindo o subdiretório se houver. Essas tags são lidas antes do JavaScript e precisam acompanhar alterações na identidade ou descrição. Confira a prévia do WhatsApp após publicar.
