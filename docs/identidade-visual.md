# Luana Ourique — Diretrizes de identidade visual para web

**Versão:** 1.0 · 02/12/2026  
**Status:** direção criativa preliminar para implementação; validação visual pendente.

## 1. Objetivo e escopo

Traduzir a marca Luana Ourique em um site institucional acolhedor, elegante, responsivo e orientado ao agendamento de avaliações. Preservar o posicionamento existente, sem redesenhar o logotipo ou apresentar decisões propostas como elementos oficiais.

Base observada: textos, bio, categorias de destaques e descrições de publicações do Instagram, além do conteúdo do site institucional. O navegador disponibilizou conteúdo textual, não capturas visuais. A paleta, fontes e regras de interface abaixo são propostas de implementação, não medições dos materiais originais.

## 2. Essência da marca

| Elemento | Diretriz |
|---|---|
| Marca | Luana Ourique |
| Posicionamento | Reequilíbrio da Pele |
| Assinatura institucional encontrada | Estética & Saúde |
| Especialidades | Estética facial, saúde capilar e cuidados corporais |
| Local de atuação | Olímpia, SP |
| Proposta de valor | Tratamentos personalizados, respeito às particularidades da pele e valorização de resultados naturais |
| Personalidade | Acolhedora, técnica, delicada, humana e contemporânea |
| Sensação desejada | Confiança, tranquilidade, cuidado e proximidade |

A experiência deve parecer um atendimento individualizado, não uma loja de procedimentos ou uma clínica impessoal. O foco principal da comunicação deve ser pele e saúde capilar; apresentar as demais especialidades como complementares, conforme validação da profissional.

## 3. Direção estética

- Minimalismo editorial, com espaços em branco generosos e composição equilibrada.
- Tons quentes e suaves, com contraste suficiente para leitura.
- Fotografias reais da profissional, clínica e procedimentos, respeitando consentimento e privacidade.
- Sofisticação discreta, sem dourado excessivo, efeitos metálicos, gradientes chamativos ou ornamentos gratuitos.
- Evitar visual hospitalar frio, estética de marketplace, cartões em excesso e aparência de template genérico.

## 4. Paleta cromática proposta

O nome de um arquivo do logotipo no site (`logo-rosinha.png`) sugere uma aplicação rosa. Os valores abaixo são escolhas preliminares, a confirmar com os materiais originais.

| Token | HEX | Uso |
|---|---|---|
| primary | `#C18F94` | Rosa antigo, acentos e identidade |
| primary-dark | `#91666A` | Destaques decorativos e elementos de apoio |
| action | `#805357` | Botões principais com texto branco |
| secondary | `#E9D0CF` | Fundos de blocos e detalhes |
| background | `#FAF7F3` | Fundo principal off-white |
| surface | `#FFFFFF` | Superfícies e cartões |
| accent | `#D8C7B8` | Bege, divisórias e fundos complementares |
| text | `#59443F` | Texto principal marrom |

Distribuição sugerida: 60% fundos claros, 25% superfícies neutras, 15% rosas e acentos. Não usar o rosa antigo como fundo de texto branco pequeno. Validar contraste WCAG AA (4,5:1 para texto normal, 3:1 para texto grande e componentes relevantes). O tom `action` é uma adaptação funcional para CTAs, não uma cor oficial.

## 5. Tipografia proposta

- **Cormorant Garamond:** títulos, frases institucionais e destaques editoriais. Pesos 500–600; itálico pontual.
- **Montserrat:** corpo, navegação, formulários e botões. Pesos 400–600.
- Títulos fluidos: H1 36–64 px; H2 30–46 px; H3 24–30 px.
- Corpo: 16–18 px, entrelinha 1,6; informações auxiliares 14 px.
- Evitar textos longos em caixa alta, fontes manuscritas em parágrafos e mais de duas famílias tipográficas.
- Preferir fontes locais WOFF2, com fallback adequado e `font-display: swap`.

## 6. Logotipo e iconografia

Utilizar o logotipo oficial fornecido pela profissional, preferencialmente SVG ou PNG transparente em alta resolução. Não reconstruir o logotipo a partir de fontes sugeridas. Solicitar versões para fundo claro e escuro e símbolo isolado, se existente. Preservar proporções e área de respiro. Não aplicar sombras ou modificar suas cores sem aprovação.

Ícones de interface: traço fino e uniforme (aprox. 1,5–2 px), simples, sem misturar famílias. Usar somente onde facilitarem a compreensão. Evitar representar ícones propostos como símbolos oficiais da marca.

## 7. Fotografia e conteúdo visual

Priorizar retratos naturais, ambiente real, detalhes de mãos e procedimentos, produtos e texturas de pele. Preferir luz suave e reprodução fiel dos tons de pele. Evitar filtros excessivos e imagens genéricas quando houver acervo próprio. Fotos de pacientes e resultados exigem autorização apropriada; não prometer resultados garantidos. Otimizar imagens em WebP/AVIF, com dimensões reservadas e texto alternativo quando informativo.

## 8. Sistema de interface

| Componente | Especificação proposta |
|---|---|
| Container | Máximo 1200 px, margens laterais 20–32 px |
| Espaçamento | Escala 4, 8, 12, 16, 24, 32, 48, 64, 80, 96 px |
| Seções | 80–96 px desktop; 48–64 px mobile |
| Botão principal | Fundo action, texto branco, raio 6 px, altura mínima 48 px |
| Botão secundário | Contorno action, fundo transparente, texto action |
| Cartões | Fundo claro, borda discreta, raio 12 px, pouca ou nenhuma sombra |
| Fotografias | Raio 8 px; enquadramento consistente |
| Formulários | Rótulos visíveis, estados de foco e erro claros |
| Navegação | Enxuta, responsiva, CTA de agendamento visível |
| Movimento | Transições discretas 150–250 ms; respeitar reduced motion |

## 9. Aplicação na página inicial

| Seção | Orientação visual e funcional |
|---|---|
| Cabeçalho | Logo oficial, menu simples e CTA Agendar avaliação |
| Hero | Retrato real da profissional, título editorial, texto curto e CTA principal |
| Especialidades | Priorizar tratamentos faciais e capilares; apresentar corporais como complemento |
| Metodologia | Explicar avaliação, personalização e acompanhamento em linguagem clara |
| Sobre | Foto autêntica e apresentação da formação e experiência, verificadas |
| Espaço | Fotografias da clínica, composição arejada e acolhedora |
| Depoimentos | Avaliações autênticas, com autorização quando necessária |
| FAQ | Dúvidas reais sobre avaliação, atendimento e agendamento |
| CTA final | Convite direto, sem urgência artificial |
| Rodapé | Contatos, localização, redes sociais e política de privacidade |

Estrutura sugerida, sujeita à definição do escopo. O objetivo principal é levar o visitante ao agendamento pelo WhatsApp. Em mobile, considerar botão fixo discreto que não cubra conteúdo nem navegação.

### Exemplo de hero (copy proposta)

**Cuidado que respeita a sua pele.**

Tratamentos estéticos personalizados para reequilibrar a pele, cuidar da saúde capilar e valorizar sua beleza natural.

CTA principal: **Agendar avaliação**. CTA secundário: **Conhecer os tratamentos**.

## 10. Tom de voz

A comunicação observada combina conteúdo educativo, acolhimento, bastidores e humor. No site, manter linguagem próxima e profissional, com frases diretas e explicações acessíveis. Usar termos como cuidado, equilíbrio, naturalidade, saúde e personalização. Evitar promessas absolutas, linguagem alarmista e padrões de beleza impostos. Priorizar o benefício concreto, sem substituir avaliação individual. Usar emojis com moderação ou dispensá-los nas páginas institucionais.

## 11. Design tokens (CSS)

```css
:root {
  --color-primary: #C18F94;
  --color-primary-dark: #91666A;
  --color-action: #805357;
  --color-secondary: #E9D0CF;
  --color-background: #FAF7F3;
  --color-surface: #FFFFFF;
  --color-accent: #D8C7B8;
  --color-text: #59443F;
  --font-heading: 'Cormorant Garamond', Georgia, serif;
  --font-body: 'Montserrat', Arial, sans-serif;
  --font-size-body: 1rem;
  --font-size-h1: clamp(2.25rem, 5vw, 4rem);
  --font-size-h2: clamp(1.875rem, 3.5vw, 2.875rem);
  --line-height-body: 1.6;
  --radius-button: 6px;
  --radius-card: 12px;
  --radius-image: 8px;
  --container-width: 1200px;
  --gutter: clamp(20px, 3vw, 32px);
  --section-spacing: clamp(48px, 7vw, 96px);
}
```

## 12. Critérios de aceitação

- [ ] Logo oficial utilizado sem deformação ou alteração não aprovada.
- [ ] Paleta e tipografia aprovadas pela profissional ou confrontadas com o manual original.
- [ ] Identidade coerente em todas as páginas e estados de componentes.
- [ ] Layout responsivo, sem rolagem horizontal, inclusive em telas de 320 px.
- [ ] Contraste, navegação por teclado, foco visível e alvos de toque adequados.
- [ ] CTA e links de agendamento testados em mobile e desktop.
- [ ] Imagens reais autorizadas e otimizadas; textos profissionais validados.
- [ ] Ausência de promessas clínicas absolutas e de depoimentos fictícios.

## 13. Referências e pendências

Fontes consultadas em 02/12/2026:

- Instagram: https://www.instagram.com/luana_ourique/
- Site institucional: https://luanaourique.com.br/
- Apresentação do espaço: https://www.instagram.com/luana_ourique/reel/DJSUT0ayTr5/
- Novo ciclo: https://www.instagram.com/luana_ourique/reel/DJCDXBPxzor/
- Reequilíbrio da pele: https://www.instagram.com/luana_ourique/reel/DceyIexudxT/

Antes da publicação, solicitar arquivos originais da marca, capturas do feed e acervo fotográfico. Confirmar cores, tipografia, assinatura e especialidades prioritárias. Este documento permite iniciar o desenvolvimento com uma direção consistente, mas não substitui o manual oficial de identidade visual.
