# Luana Ourique — Estética & Saúde

Novo site institucional de Luana Ourique (Olímpia, SP), feito do zero a partir de [`docs/identidade-visual.md`](docs/identidade-visual.md). O foco é pele e saúde capilar, e a conversão principal é o agendamento de avaliação pelo WhatsApp.

As referências de mercado e os padrões aplicados estão em [`docs/referencias.md`](docs/referencias.md).

## Estrutura

- `index.html`: página única com apresentação, tratamentos, primeira consulta, antes e depois, sobre, espaço, depoimentos, perguntas frequentes, blog e contato. Inclui metadados SEO, Open Graph e schema.org (`BeautySalon`).
- `blog/index.html` e uma pasta por post (`/<slug>/index.html`): o blog migrado do WordPress, com 38 posts. Os posts ficam na raiz para manter as mesmas URLs do site antigo (`/efeito-glow/`, `/pele-seca/` etc.), sem perder o SEO e sem precisar de redirecionamento.
- `politica-de-privacidade.html` e `404.html`.
- `assets/site.css`: design tokens da identidade (cores, tipografia, espaçamentos) e layout responsivo.
- `assets/site.js`: menu mobile, links de WhatsApp com mensagem por contexto, galeria com filtro, barra de agendamento fixa no celular.
- `assets/fonts/`: Cormorant Garamond e Montserrat em WOFF2 local, sem Google Fonts.
- `assets/img/` e `assets/video/`: mídias do site atual otimizadas (imagens de 16 MB para 0,7 MB e vídeos de 56 MB para 12 MB).
- `scripts/optimize-media.mjs`: gera as mídias a partir dos originais em `.source/`, que não é versionado.
- `scripts/build-blog.mjs`: importa os posts da API do WordPress, limpa o HTML, converte as capas para WebP e gera as páginas do blog, os 4 posts mais recentes da home e o `sitemap.xml`. O cabeçalho e o rodapé dos posts são copiados do `index.html`.
- `robots.txt` e `sitemap.xml`.

## Desenvolvimento

O site é estático e não precisa de build. Para visualizar:

```powershell
npx http-server . -p 8090 -c-1
```

Para regenerar as mídias, os originais devem estar em `.source/img` e `.source/video`:

```powershell
npm install
npm run media
```

## Blog

Para gerar o blog de novo depois de mudar o cabeçalho ou o rodapé do `index.html`:

```powershell
npm run blog
```

Para buscar posts novos no WordPress (enquanto ele estiver no ar):

```powershell
npm run blog -- --fetch
```

Não edite os arquivos dos posts à mão: eles são sobrescritos. Para um post novo depois que o WordPress sair do ar, o caminho mais simples é transformar o `.source/blog/posts.json` em arquivos Markdown versionados.

## Páginas de tratamento

Cada tratamento com página própria fica em `content/tratamentos/<nome>.html`. O arquivo começa com um bloco `<!-- meta {...} -->` (slug, título, descrição, imagem, mensagem de WhatsApp) e usa `{{UP}}` nos caminhos. O `npm run blog` gera a página em `/<slug>/`, com o cabeçalho e o rodapé da página inicial, a janela de agendamento, os dados para o Google (`Service`) e a entrada no `sitemap.xml`.

Exemplo pronto: `content/tratamentos/limpeza-de-pele.html` → `/limpeza-de-pele-olimpia/`. O texto saiu dos próprios posts do blog da Luana e precisa da revisão dela.

## Pendências antes de publicar

- [ ] **Autorização de imagem**: confirmar o consentimento das clientes que aparecem nos antes e depois e dos autores dos depoimentos do Google.
- [ ] **Conteúdo**: os textos estão em primeira pessoa, na voz da Luana. Ela precisa ler e ajustar com o jeito dela de falar, além de validar a lista de tratamentos, as respostas do FAQ e a consultoria de skincare. Atenção especial ao "reequilíbrio da pele" no topo e ao bloco "O que te incomoda?": os textos descrevem como ela trata cada queixa e foram deduzidos dos tratamentos que ela oferece.
- [ ] **Avaliações**: o resumo "Excelente · 10 avaliações no Google" e as 5 estrelas de cada depoimento vêm do widget do site antigo. Conferir a nota e o número atuais no Google.
- [ ] **Pedido de horário**: o botão "Pedir um horário" deixa a cliente escolher serviço, dia e período (manhã, tarde ou qualquer horário). O pedido segue pelo WhatsApp e a Luana confirma; nenhum horário ocupado é mostrado. Confirmar com a Luana os períodos e se ela atende aos sábados. A versão com agenda real é um avulso à parte.
- [ ] **Dados para a faixa de provas e informações práticas** (ver `docs/analise-concorrentes.md`): nota e número de avaliações no Google, ano de início, horários, duração e valor da avaliação, formas de pagamento.
- [ ] **Paleta**: o logotipo oficial usa um marrom-avermelhado (~`#6B3028`), e a parede do espaço usa terracota. A paleta da identidade é preliminar; confirmar com o manual da marca.
- [ ] **Logo**: hoje é usado o `logo-rosinha.png` do site atual. Pedir o arquivo original em SVG e as versões para fundo escuro.
- [ ] **Blog**: os 38 posts foram migrados sem alterar o texto. Só os intertítulos que estavam como parágrafo viraram títulos de verdade. Os temas (Pele, Corpo, Cabelo, Bem-estar) foram definidos pelo script, porque as categorias do WordPress eram inconsistentes; vale a Luana revisar.
- [ ] **Publicação**: escolher a hospedagem (GitHub Pages, como nos outros projetos, com `CNAME`) e criar um redirecionamento de `/politicas-de-privacidade/` para a nova página. As URLs dos posts e do `/blog/` foram mantidas.
- [ ] **Google**: atualizar o site no Perfil da Empresa e enviar o `sitemap.xml` ao Search Console.
