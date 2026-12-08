// Gera o blog estático a partir dos posts do WordPress antigo.
//
// Uso: npm run blog            (usa .source/blog/posts.json se existir)
//      npm run blog -- --fetch (baixa os posts de novo da API do WordPress)
//
// Saída:
//   /<slug>/index.html      um post por pasta, mantendo as URLs antigas (SEO)
//   /blog/index.html        lista de posts com filtro por tema
//   /assets/img/blog/*      capas em WebP (card e página) e imagem de compartilhamento
//   index.html              os 4 posts mais recentes entre <!-- blog:inicio --> e <!-- blog:fim -->
//   sitemap.xml             regenerado com todas as páginas
//
// Cabeçalho, rodapé e ícones vêm do index.html: altere lá e rode de novo.
import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync, readdirSync } from 'node:fs';
import sanitizeHtml from 'sanitize-html';
import sharp from 'sharp';

const SITE = 'https://luanaourique.com.br';
const API = `${SITE}/wp-json/wp/v2/posts?per_page=100&_embed=wp:featuredmedia,wp:term`;
const SRC = '.source/blog';
const IMG_OUT = 'assets/img/blog';
const WA = '5517981437359';
// Caminhos relativos: as páginas geradas ficam a um nível da raiz (/blog/, /<slug>/),
// assim o site funciona tanto em luanaourique.com.br quanto em pedroesquerdo.github.io/luanaourique/.
const UP = '../';
mkdirSync(`${SRC}/img`, { recursive: true });
mkdirSync(IMG_OUT, { recursive: true });

// ---------- Dados ----------
if (process.argv.includes('--fetch') || !existsSync(`${SRC}/posts.json`)) {
  const res = await fetch(API);
  if (!res.ok) throw new Error(`API do WordPress respondeu ${res.status}`);
  writeFileSync(`${SRC}/posts.json`, await res.text());
}
const raw = JSON.parse(readFileSync(`${SRC}/posts.json`, 'utf8'));

const entities = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', hellip: '…', ndash: '–', mdash: '—', laquo: '«', raquo: '»', ldquo: '“', rdquo: '”', lsquo: '‘', rsquo: '’' };
const decode = (s) => s
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
  .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&([a-z]+);/gi, (m, n) => entities[n.toLowerCase()] ?? m);
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const text = (html) => decode(sanitizeHtml(html, { allowedTags: [], allowedAttributes: {} })).replace(/\s+/g, ' ').trim();

const months = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const fmtDate = (iso) => { const d = new Date(iso); return `${d.getDate()} de ${months[d.getMonth()]} de ${d.getFullYear()}`; };

// Temas do blog (as categorias do WordPress eram inconsistentes)
function topicOf(post, cats) {
  const t = text(post.title.rendered).toLowerCase();
  if (cats.includes('Capilar') || /cabelo|capilar/.test(t)) return { key: 'cabelo', label: 'Cabelo' };
  if (cats.includes('Estética Corporal') && !cats.includes('Estética Facial')) return { key: 'corpo', label: 'Corpo' };
  if (/celulite|drenagem|pernas|lipedema|massagem|detox|depila|carbox/.test(t)) return { key: 'corpo', label: 'Corpo' };
  if (cats.includes('Estética Facial') || /pele|skincare|acne|manchas|glow|peeling|pelling|dermaplaning|microagulhamento|ácidos|rosto|limpeza/.test(t)) return { key: 'pele', label: 'Pele' };
  return { key: 'bem-estar', label: 'Bem-estar' };
}

function cleanContent(html) {
  let out = sanitizeHtml(html, {
    allowedTags: ['p', 'h2', 'h3', 'h4', 'ul', 'ol', 'li', 'strong', 'em', 'a', 'br', 'hr', 'blockquote', 'figure', 'figcaption', 'img'],
    allowedAttributes: { a: ['href'], img: ['src', 'alt', 'width', 'height'] },
    transformTags: {
      h1: 'h2',
      b: 'strong',
      i: 'em',
      a: (tag, attribs) => {
        let href = attribs.href || '';
        if (href.startsWith(SITE)) href = UP + href.slice(SITE.length).replace(/^\//, '');
        return { tagName: 'a', attribs: href.startsWith('http') ? { href, target: '_blank', rel: 'noopener' } : { href } };
      },
    },
    allowedSchemes: ['http', 'https', 'mailto', 'tel'],
    exclusiveFilter: (frame) => ['p', 'li', 'h2', 'h3', 'h4'].includes(frame.tag) && !frame.text.trim() && !frame.mediaChildren?.length,
  });
  out = out.replace(/&nbsp;/g, ' ').replace(/\n{3,}/g, '\n\n');
  // Parágrafos curtos em forma de pergunta eram usados como intertítulo: viram <h2>
  out = out.replace(/<p>([^<]{8,90}\?)<\/p>/g, '<h2>$1</h2>');
  // Parágrafo que só contém um negrito curto também era intertítulo
  out = out.replace(/<p><strong>([^<]{4,90})<\/strong><\/p>/g, '<h3>$1</h3>');
  return out.trim();
}

async function download(url, file) {
  if (existsSync(file)) return file;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Falha ao baixar ${url}: ${res.status}`);
  writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  return file;
}

const posts = [];
for (const p of raw) {
  const cats = (p._embedded?.['wp:term']?.[0] || []).map((c) => decode(c.name));
  const media = p._embedded?.['wp:featuredmedia']?.[0];
  const title = text(p.title.rendered);
  const excerpt = text(p.excerpt.rendered).replace(/\s*\[…\]\s*$|\s*\[\.\.\.\]\s*$/, '…');
  let content = cleanContent(p.content.rendered);

  // Imagens dentro do texto: baixa e converte
  let n = 0;
  for (const m of [...content.matchAll(/<img src="([^"]+)"/g)]) {
    const url = decode(m[1]);
    const ext = url.split('?')[0].split('.').pop();
    const local = await download(url, `${SRC}/img/${p.slug}-conteudo-${++n}.${ext}`);
    const out = `${IMG_OUT}/${p.slug}-conteudo-${n}.webp`;
    if (!existsSync(out)) await sharp(local).resize({ width: 960, withoutEnlargement: true }).webp({ quality: 78 }).toFile(out);
    content = content.replace(m[0], `<img loading="lazy" src="${UP}${out}"`);
  }

  let cover = null;
  if (media?.source_url) {
    const ext = media.source_url.split('.').pop();
    const local = await download(media.source_url, `${SRC}/img/${p.slug}.${ext}`);
    const meta = await sharp(local).metadata();
    const card = `${IMG_OUT}/${p.slug}-480.webp`;
    const big = `${IMG_OUT}/${p.slug}-960.webp`;
    const og = `${IMG_OUT}/${p.slug}-og.jpg`;
    if (!existsSync(card)) await sharp(local).resize(480, 384, { fit: 'cover' }).webp({ quality: 75 }).toFile(card);
    if (!existsSync(big)) await sharp(local).resize({ width: 960, withoutEnlargement: true }).webp({ quality: 78 }).toFile(big);
    if (!existsSync(og)) await sharp(local).resize(1200, 630, { fit: 'cover' }).jpeg({ quality: 72, mozjpeg: true }).toFile(og);
    const bigMeta = await sharp(big).metadata();
    cover = { card, big: `${UP}${big}`, og: `${SITE}/${og}`, w: bigMeta.width, h: bigMeta.height, alt: decode(media.alt_text || '') || '' };
    void meta;
  }

  const words = text(content).split(' ').length;
  posts.push({
    slug: p.slug, title, excerpt, content, cover,
    date: p.date, modified: p.modified,
    topic: topicOf(p, cats),
    minutes: Math.max(2, Math.round(words / 200)),
  });
}
posts.sort((a, b) => b.date.localeCompare(a.date));

// ---------- Partes compartilhadas, tiradas do index.html ----------
const home = readFileSync('index.html', 'utf8');
const between = (s, start, endMarker) => {
  const i = s.indexOf(start);
  const j = s.indexOf(endMarker, i);
  if (i < 0 || j < 0) throw new Error(`Trecho não encontrado no index.html: ${start}`);
  return s.slice(i, j + endMarker.length);
};
const absolutize = (s) => s
  // Só links (<a>): os ícones usam <use href="#i-..."> e precisam continuar locais
  .replace(/(<a\b[^>]*?\shref=)"#inicio"/g, `$1"${UP}"`)
  .replace(/(<a\b[^>]*?\shref=)"#([a-z-]+)"/g, `$1"${UP}#$2"`)
  .replace(/(src|href)="(assets\/|politica-de-privacidade\.html|blog\/)/g, `$1="${UP}$2`);
const sprite = between(home, '<svg width="0" height="0"', '</svg>');
const headerBase = absolutize(between(home, '<header class="site-header"', '</header>'));
const header = headerBase
  .replace(`<a href="${UP}blog/">Blog</a>`, `<a href="${UP}blog/" aria-current="page">Blog</a>`);
const footer = absolutize(between(home, '<footer class="site-footer">', '</footer>'));
const waFloat = (msg) => between(home, '<a class="wa-float"', '</a>').replace(/data-wa="[^"]*"/, `data-wa="${esc(msg)}"`);
// Janela de agendamento (simulação), usada nas páginas de tratamento
const bookingDialog = between(home, '<dialog class="booking"', '</dialog>');

const page = ({ title, description, canonical, image, ogType = 'website', jsonld, body, waMsg, hdr = header, extra = '' }) => `<!doctype html>
<html lang="pt-BR" class="no-js">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <script>document.documentElement.classList.replace('no-js', 'js');</script>
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <link rel="canonical" href="${canonical}">
  <meta name="theme-color" content="#FAF7F3">
  <link rel="icon" href="${UP}favicon.png" type="image/png">
  <link rel="apple-touch-icon" href="${UP}apple-touch-icon.png">
  <meta property="og:type" content="${ogType}">
  <meta property="og:locale" content="pt_BR">
  <meta property="og:site_name" content="Luana Ourique — Estética &amp; Saúde">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${image}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="preload" href="${UP}assets/fonts/cormorant-garamond-latin-500-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="${UP}assets/fonts/montserrat-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="${UP}assets/site.css">
  <script type="application/ld+json">${JSON.stringify(jsonld)}</script>
</head>
<body>
  <a class="skip-link" href="#conteudo">Pular para o conteúdo</a>

  ${sprite}

  ${hdr}

${body}

  ${footer}
${extra}

  ${waFloat(waMsg)}

  <script src="${UP}assets/site.js" defer></script>
</body>
</html>
`;

const card = (p, headingTag = 'h3', up = UP) => `<a class="post" href="${up}${p.slug}/" data-cat="${p.topic.key}">
            ${p.cover ? `<img src="${up}${p.cover.card}" alt="" width="480" height="384" loading="lazy">` : ''}
            <span class="post-meta">${p.topic.label} · ${fmtDate(p.date)}</span>
            <${headingTag}>${esc(p.title)}</${headingTag}>
          </a>`;

// ---------- Páginas dos posts ----------
// Limpa as pastas de posts geradas antes (identificadas pelo marcador)
for (const dir of readdirSync('.', { withFileTypes: true })) {
  if (!dir.isDirectory()) continue;
  const f = `${dir.name}/index.html`;
  if (existsSync(f) && readFileSync(f, 'utf8').includes('<!-- gerado por scripts/build-blog.mjs -->')) rmSync(dir.name, { recursive: true });
}

for (const p of posts) {
  const url = `${SITE}/${p.slug}/`;
  const related = posts.filter((o) => o !== p && o.topic.key === p.topic.key).slice(0, 3);
  while (related.length < 3) { const o = posts.find((x) => x !== p && !related.includes(x)); if (!o) break; related.push(o); }
  const body = `  <main id="conteudo">
    <article class="article">
      <div class="wrap article-head">
        <p class="breadcrumb"><a href="${UP}blog/">Blog</a> <span aria-hidden="true">/</span> ${p.topic.label}</p>
        <h1>${esc(p.title)}</h1>
        <p class="article-meta">Por Luana Ourique · <time datetime="${p.date.slice(0, 10)}">${fmtDate(p.date)}</time> · ${p.minutes} min de leitura</p>
      </div>
      ${p.cover ? `<div class="wrap article-cover"><img src="${p.cover.big}" alt="${esc(p.cover.alt)}" width="${p.cover.w}" height="${p.cover.h}" fetchpriority="high"></div>` : ''}
      <div class="wrap">
        <div class="prose article-body">
${p.content}
        </div>
        <aside class="author-box">
          <img src="${UP}assets/img/luana-retrato-480.webp" alt="" width="96" height="96" loading="lazy">
          <div>
            <p><strong>Luana Ourique</strong> é esteticista e cosmetóloga formada pela UNIRP e atende com hora marcada em Olímpia (SP).</p>
            <a class="button" data-wa="${esc(`Oi, Luana! Li o texto "${p.title}" no blog e queria agendar uma avaliação.`)}" href="https://wa.me/${WA}" target="_blank" rel="noopener">
              <svg class="icon" aria-hidden="true"><use href="#i-whatsapp"/></svg>Agendar avaliação
            </a>
          </div>
        </aside>
      </div>
    </article>

    <section class="section related">
      <div class="wrap">
        <h2>Leia também</h2>
        <div class="posts posts-3">
          ${related.map((r) => card(r)).join('\n          ')}
        </div>
      </div>
    </section>
  </main>`;
  const jsonld = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: p.title,
    description: p.excerpt,
    image: p.cover?.og,
    datePublished: p.date,
    dateModified: p.modified,
    mainEntityOfPage: url,
    inLanguage: 'pt-BR',
    author: { '@type': 'Person', name: 'Luana Ourique', jobTitle: 'Esteticista e cosmetóloga', url: `${SITE}/#sobre` },
    publisher: { '@id': `${SITE}/#negocio` },
  };
  mkdirSync(p.slug, { recursive: true });
  writeFileSync(`${p.slug}/index.html`, '<!-- gerado por scripts/build-blog.mjs -->\n' + page({
    title: `${p.title} | Blog Luana Ourique`,
    description: p.excerpt.slice(0, 158),
    canonical: url,
    image: p.cover?.og || `${SITE}/assets/img/og-image.jpg`,
    ogType: 'article',
    jsonld,
    waMsg: `Oi, Luana! Li o texto "${p.title}" no blog e queria tirar uma dúvida.`,
    body,
  }));
}

// ---------- Lista do blog ----------
const topics = [...new Map(posts.map((p) => [p.topic.key, p.topic.label])).entries()];
const blogBody = `  <main id="conteudo">
    <section class="section blog-index">
      <div class="wrap">
        <div class="section-heading">
          <h1>Blog</h1>
          <p>Textos sobre pele, cabelo e cuidados com o corpo, com dicas para o dia a dia e explicações sobre os tratamentos que eu faço.</p>
        </div>
        <div class="results-filter" role="group" aria-label="Filtrar por tema">
          <button class="chip" type="button" data-post-filter="todos" aria-pressed="true">Todos</button>
          ${topics.map(([k, l]) => `<button class="chip" type="button" data-post-filter="${k}" aria-pressed="false">${l}</button>`).join('\n          ')}
        </div>
        <div class="posts posts-3" id="lista-posts">
          ${posts.map((p) => card(p, 'h2')).join('\n          ')}
        </div>
      </div>
    </section>
  </main>`;
mkdirSync('blog', { recursive: true });
writeFileSync('blog/index.html', page({
  title: 'Blog | Luana Ourique — Estética em Olímpia',
  description: 'Dicas de cuidados com a pele, o cabelo e o corpo, e explicações sobre tratamentos estéticos, por Luana Ourique, esteticista em Olímpia (SP).',
  canonical: `${SITE}/blog/`,
  image: `${SITE}/assets/img/og-image.jpg`,
  jsonld: { '@context': 'https://schema.org', '@type': 'Blog', name: 'Blog Luana Ourique', url: `${SITE}/blog/`, inLanguage: 'pt-BR', publisher: { '@id': `${SITE}/#negocio` } },
  waMsg: 'Oi, Luana! Vim pelo blog e queria agendar uma avaliação.',
  body: blogBody,
}));

// ---------- Páginas de tratamento ----------
// Cada arquivo em content/tratamentos/ começa com <!-- meta {...} --> e usa {{UP}} nos caminhos.
const treatments = [];
if (existsSync('content/tratamentos')) {
  for (const file of readdirSync('content/tratamentos').filter((f) => f.endsWith('.html')).sort()) {
    const src = readFileSync(`content/tratamentos/${file}`, 'utf8');
    const m = src.match(/^<!-- meta (\{[\s\S]*?\}) -->\s*/);
    if (!m) throw new Error(`content/tratamentos/${file}: falta o bloco <!-- meta {...} -->`);
    const meta = JSON.parse(m[1]);
    const url = `${SITE}/${meta.slug}/`;
    const body = src.slice(m[0].length).replaceAll('{{UP}}', UP);
    const jsonld = {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: meta.name,
      serviceType: meta.name,
      description: meta.description,
      url,
      areaServed: { '@type': 'City', name: 'Olímpia, SP' },
      provider: { '@id': `${SITE}/#negocio` },
    };
    mkdirSync(meta.slug, { recursive: true });
    writeFileSync(`${meta.slug}/index.html`, '<!-- gerado por scripts/build-blog.mjs -->\n' + page({
      title: meta.title,
      description: meta.description,
      canonical: url,
      image: meta.image ? `${SITE}/${meta.image}` : `${SITE}/assets/img/og-image.jpg`,
      jsonld,
      waMsg: meta.waMsg,
      body,
      hdr: headerBase,
      extra: `  ${bookingDialog}\n`,
    }));
    treatments.push(meta.slug);
  }
}

// ---------- Home: 4 posts mais recentes ----------
const start = '<!-- blog:inicio -->';
const end = '<!-- blog:fim -->';
const i = home.indexOf(start);
const j = home.indexOf(end);
if (i < 0 || j < 0) throw new Error('Marcadores <!-- blog:inicio --> / <!-- blog:fim --> não encontrados no index.html');
const homeCards = posts.slice(0, 4).map((p) => card(p, 'h3', '')).join('\n          ');
writeFileSync('index.html', home.slice(0, i + start.length) + '\n          ' + homeCards + '\n          ' + home.slice(j));

// ---------- Sitemap ----------
const today = new Date().toISOString().slice(0, 10);
const urls = [
  [`${SITE}/`, today],
  ...treatments.map((slug) => [`${SITE}/${slug}/`, today]),
  [`${SITE}/blog/`, posts[0].modified.slice(0, 10)],
  ...posts.map((p) => [`${SITE}/${p.slug}/`, p.modified.slice(0, 10)]),
  [`${SITE}/politica-de-privacidade.html`, '2026-12-02'],
];
writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(([u, d]) => `  <url><loc>${u}</loc><lastmod>${d}</lastmod></url>`).join('\n')}
</urlset>
`);

console.log(`Blog gerado: ${posts.length} posts, temas: ${topics.map(([, l]) => l).join(', ')}. Páginas de tratamento: ${treatments.join(', ') || 'nenhuma'}.`);
