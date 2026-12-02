// Gera as mídias otimizadas do site a partir dos originais em .source/
// (baixados de luanaourique.com.br). Uso: npm run media
import sharp from 'sharp';
import ffmpeg from 'ffmpeg-static';
import { execFileSync } from 'node:child_process';
import { mkdirSync, existsSync } from 'node:fs';

const SRC = '.source';
const IMG = 'assets/img';
const VID = 'assets/video';
mkdirSync(`${IMG}/resultados`, { recursive: true });
mkdirSync(`${IMG}/blog`, { recursive: true });
mkdirSync(VID, { recursive: true });

const q = { quality: 78, effort: 5 };

async function webp(input, output, width, opts = {}) {
  let img = sharp(input);
  if (opts.extract) img = img.extract(opts.extract);
  if (width) img = img.resize({ width, withoutEnlargement: true });
  if (opts.height) img = img.resize({ width, height: opts.height, fit: 'cover', position: opts.position || 'attention' });
  await img.webp(q).toFile(output);
}

// Quadros de vídeo como fotos do espaço (ffmpeg → png temporário → webp)
function frame(video, second, out) {
  const tmp = `${SRC}/frame-${out}.png`;
  if (!existsSync(tmp)) {
    execFileSync(ffmpeg, ['-y', '-loglevel', 'error', '-ss', String(second), '-i', `${SRC}/video/${video}`, '-frames:v', '1', tmp]);
  }
  return tmp;
}

// Marca
await sharp(`${SRC}/img/2024-09-logo-rosinha.png`).resize(240).webp({ ...q, quality: 90 }).toFile(`${IMG}/logo.webp`);
await sharp(`${SRC}/img/2024-09-logo-rosinha.png`).resize(240).png().toFile(`${IMG}/logo.png`);
await sharp(`${SRC}/img/2024-09-logo-rosinha.png`).resize(512).png().toFile('favicon.png');
await sharp(`${SRC}/img/2024-09-logo-rosinha.png`).resize(180).flatten({ background: '#FAF7F3' }).png().toFile('apple-touch-icon.png');

// Retratos e espaço
for (const w of [480, 900]) {
  await webp(`${SRC}/img/capa-video.png`, `${IMG}/luana-retrato-${w}.webp`, w, { height: Math.round(w * 1.25), position: 'north' });
  await webp(`${SRC}/img/espaco-luana-scaled.jpg`, `${IMG}/espaco-recepcao-${w}.webp`, w, { height: Math.round(w * 1.25) });
}
await webp(`${SRC}/img/2024-10-carbox-2.png`, `${IMG}/atendimento-aparelho.webp`, 640, { extract: { left: 210, top: 200, width: 600, height: 760 } });

const frames = [
  ['video-espaco.mp4', 8, 'espaco-sala'],
  ['video-espaco.mp4', 44, 'espaco-maca'],
  ['video-espaco.mp4', 49, 'espaco-consultorio'],
  ['video-espaco.mp4', 24, 'espaco-detalhe'],
  ['video-espaco.mp4', 5, 'poster-espaco'],
  ['Video-Luana-.mp4', 13, 'poster-luana'],
];
for (const [v, s, name] of frames) {
  await webp(frame(v, s, name), `${IMG}/${name}.webp`, 720, { height: 960, position: 'centre' });
}

// Consultoria de skincare (recorte da foto real no banner)
await webp(`${SRC}/img/2024-10-1.png`, `${IMG}/consultoria-skincare.webp`, 720, { extract: { left: 40, top: 0, width: 700, height: 833 } });

// Resultados (antes e depois) — exigem autorização de uso de imagem
const resultados = {
  'pele-acne-1': '2024-09-pele-acne-2222.png',
  'pele-acne-2': '2024-09-pele-acne1111.png',
  'pele-acne-3': '2024-09-pele-acne-222.png',
  'acne-limpeza': '2025-08-tratamento-acne-limpeza.png',
  'acne': '2025-08-Tratamento-acne.png',
  'limpeza-1': '2024-09-limpeza-22.png',
  'limpeza-2': '2024-09-limpeza1111.png',
  'limpeza-nariz': '2026-05-limpeza-nariz.png',
  'alopecia-1': '2024-09-alopecia11.png',
  'alopecia-2': '2025-08-tratamento-alopecia.png',
  'alopecia-3': '2025-01-alopecia-22.2.png',
  'queda-capilar-1': '2024-09-tratamento-queda-de-cabelo-Luana-Ourique.png',
  'queda-capilar-2': '2024-09-Tratamentgo-alopecia-Luana-Ourique.png',
  'drenagem': '2024-09-drenagem-linfatica-em-olimpia.png',
  'gordura-localizada': '2024-09-gordura-loc1.png',
};
for (const [name, file] of Object.entries(resultados)) {
  await webp(`${SRC}/img/${file}`, `${IMG}/resultados/${name}.webp`, 600);
}

// Blog
const blog = {
  'efeito-glow': '2026-11-Pele-iluminada-Luana-Ourique.png',
  'pernas-inchadas': '2026-11-Pernas-inchadas-Luana-Ourique.png',
  'avaliacao-estetica': '2026-07-Avaliacao-estetica.png',
  'pele-seca': '2026-07-Pele-ressecada-Luana-Ourique.png',
};
for (const [name, file] of Object.entries(blog)) {
  await webp(`${SRC}/img/${file}`, `${IMG}/blog/${name}.webp`, 640);
}

// Imagem de compartilhamento (1200x630)
await sharp(frame('Video-Luana-.mp4', 13, 'poster-luana')).resize(1200, 630, { fit: 'cover', position: 'north' }).jpeg({ quality: 80 }).toFile(`${IMG}/og-image.jpg`);

// Vídeos: 540p, H.264, sem perder o áudio (vídeo de boas-vindas é narrado)
for (const [input, out] of [['Video-Luana-.mp4', 'boas-vindas.mp4'], ['video-espaco.mp4', 'tour-espaco.mp4']]) {
  if (existsSync(`${VID}/${out}`)) continue;
  execFileSync(ffmpeg, ['-y', '-loglevel', 'error', '-i', `${SRC}/video/${input}`,
    '-vf', 'scale=540:-2,fps=30', '-c:v', 'libx264', '-preset', 'slow', '-crf', '28', '-profile:v', 'high',
    '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '80k', '-movflags', '+faststart', `${VID}/${out}`]);
}
console.log('Mídias geradas.');
