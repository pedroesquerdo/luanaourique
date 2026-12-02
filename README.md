# Luana Ourique — Estética & Saúde

Novo site institucional de Luana Ourique (Olímpia, SP), feito do zero a partir de [`docs/identidade-visual.md`](docs/identidade-visual.md). O foco é pele e saúde capilar, e a conversão principal é o agendamento de avaliação pelo WhatsApp.

As referências de mercado e os padrões aplicados estão em [`docs/referencias.md`](docs/referencias.md).

## Estrutura

- `index.html`: página única com hero, especialidades, metodologia, consultoria de skincare, resultados, sobre, espaço, depoimentos, FAQ, blog e contato. Inclui metadados SEO, Open Graph e schema.org (`BeautySalon`).
- `politica-de-privacidade.html` e `404.html`.
- `assets/site.css`: design tokens da identidade (cores, tipografia, espaçamentos) e layout responsivo.
- `assets/site.js`: menu mobile, links de WhatsApp com mensagem por contexto, galeria com filtro, barra de agendamento fixa no celular e animações discretas (respeitam `prefers-reduced-motion`).
- `assets/fonts/`: Cormorant Garamond e Montserrat em WOFF2 local, sem Google Fonts.
- `assets/img/` e `assets/video/`: mídias do site atual otimizadas (imagens de 16 MB para 0,7 MB e vídeos de 56 MB para 12 MB).
- `scripts/optimize-media.mjs`: gera as mídias a partir dos originais em `.source/`, que não é versionado.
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

## Pendências antes de publicar

- [ ] **Autorização de imagem**: confirmar o consentimento das clientes que aparecem nos antes e depois e dos autores dos depoimentos do Google.
- [ ] **Conteúdo**: validar com a Luana os anos de experiência ("+5 anos"), a lista de tratamentos, as respostas do FAQ e a seção de consultoria de skincare.
- [ ] **Paleta**: o logotipo oficial usa um marrom-avermelhado (~`#6B3028`), e a parede do espaço usa terracota. A paleta da identidade é preliminar; confirmar com o manual da marca.
- [ ] **Logo**: hoje é usado o `logo-rosinha.png` do site atual. Pedir o arquivo original em SVG e as versões para fundo escuro.
- [ ] **Blog**: os cards apontam para os posts do WordPress atual (`/efeito-glow/` etc.). Antes de trocar o domínio, decidir entre migrar os posts ou manter o WordPress em um subdomínio (ex.: `blog.luanaourique.com.br`) com redirecionamentos 301.
- [ ] **Publicação**: escolher a hospedagem (GitHub Pages, como nos outros projetos, com `CNAME`) e configurar redirecionamentos das URLs antigas (`/politicas-de-privacidade/`, posts).
- [ ] **Google**: atualizar o site no Perfil da Empresa e enviar o `sitemap.xml` ao Search Console.
