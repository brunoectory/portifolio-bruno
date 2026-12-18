# Portfólio — Bruno Ectory

Portfólio oficial de apresentação para clientes: **criação de sites e sistemas para pequenas empresas**.
Scroll storytelling fora da casinha, identidade azul-marinho + degradê laranja→amarelo + azul elétrico/ciano no vidro (glass), tema claro/escuro.

> Oferta honesta: sites e sistemas. **Não** oferece marketing, SEO, tráfego pago nem gestão de redes — e não promete vendas.

## Como rodar

```bash
npm install
npm run dev      # desenvolvimento
npm run build    # gera a pasta dist/ pronta para publicar
npm run preview  # confere o build localmente
```

Stack: Vite + React + TypeScript + Tailwind CSS. Animações por scroll com CSS/IntersectionObserver, sem biblioteca pesada. Vídeo demo sob demanda (poster + play), mobile primeiro.

## Configurar (um arquivo só)

Edite **`src/config.ts`**:

| Campo | O que é |
|---|---|
| `displayName` | Nome de vitrine (hoje: placeholder "Bruno Ectory") |
| `whatsapp` | Número com DDI+DDD, só dígitos — ex.: `"5515999999999"`. Vazio = botão oferece copiar a mensagem |
| `domain` | Domínio oficial quando existir |
| `prices` | Faixas "a partir de" (estimativa). `null` = mostra "Pedir orçamento" |

### Posicionamento de preço (decisão do Bruno, 18/12/2026)

Analisar o mercado e ficar **sempre no meio: nem o mais caro, nem o mais barato**.
Enquanto as faixas não forem validadas com essa análise, o site mostra só "Pedir orçamento"
(`prices` em `null`). Quando validar, preencher as faixas em `src/config.ts` marcadas como estimativa.

## Vídeo demo

A cena da Central de Leads usa dois arquivos em `public/`:

- `video-demo-prospeccao.mp4` (24s, 9:16, dados fictícios)
- `video-demo-prospeccao-poster.jpg`

Eles são binários e **não sobem pelo conector do GitHub** (só texto). Para colocar no repositório:
arraste os dois arquivos para a pasta `public/` na página do GitHub, ou rode `git add public/video-demo-prospeccao.mp4 public/video-demo-prospeccao-poster.jpg && git commit && git push` num clone local.

## Publicar

**Agora, grátis e com HTTPS (GitHub Pages):** o workflow
`.github/workflows/deploy-pages.yml` builda com `VITE_BASE=/portifolio-bruno/`
a cada push na `main`. Falta só, uma vez, em Settings → Pages → Source:
**GitHub Actions**. URL: https://brunoectory.github.io/portifolio-bruno/
(O `brunoectory.github.io` atual é o portfólio de dev para vagas — não mexer nele.)

**Depois, com domínio próprio:** comprar o domínio, apontar para a VPS,
`npm run build` (base `/`) e servir `dist/` (Nginx/Traefik) com HTTPS.
