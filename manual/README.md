# Manual da Ravena

Site estático com todos os comandos da RavenaBot, organizados por **jogo** (Pescaria, Jardim das Sombras, Waifuletes, Jogo do Bicho, Caça-coisas, Roleta Russa, Anagrama…) e por **funcionalidade** (stickers, IA, downloads, utilidades, administração do grupo).

- Busca instantânea (ignora acentos; atalho `/`), com link compartilhável: `?q=pescar`
- Link direto para cada seção: `#pesca`, `#fazenda`, `#waifuletes`, `#downloads`, `#admin`…
- Clique num exemplo para copiá-lo

Manual não oficial. Fontes:

- catálogo público em <https://ravena.moothz.com/cmd> (`/api/public-commands`);
- código-fonte em <https://github.com/moothz/ravena-ai>: selos de cada comando (só admin, precisa de mídia, espera longa), comandos que não aparecem no catálogo e as regras dos guias "Como jogar".

## Como funciona

- `data/commands.json`: catálogo público (atualizado por `npm run fetch`).
- `data/code-meta.json`: metadados lidos do código sem executá-lo (`RAVENA_SRC=/caminho/ravena-ai npm run meta`). O workflow do GitHub faz isso sozinho.
- `src/guias.js`: guias "Como jogar" de cada jogo, escritos à mão a partir do código. Revise quando as regras mudarem.
- `scripts/build.js`: organização por jogo/funcionalidade, correções de descrição (`DESC`) e comandos extras (`EXTRAS`).

`npm run build` baixa o catálogo atualizado (`scripts/fetch.js`, que mantém a cópia em `data/commands.json` se a API falhar) e gera `dist/index.html` (`scripts/build.js` + `src/template.html`). Não há dependências.

A organização por jogo/funcionalidade fica em `scripts/build.js` (listas `games`, `feats` e `mgmt`). Comandos novos que não se encaixem em nenhum grupo caem em "Outros".

## Publicar

**GitHub Pages:** no repositório, em *Settings → Pages*, escolha *Source: GitHub Actions*. O workflow (`.github/workflows/deploy.yml`, na raiz) publica a cada push em `manual/` e todo dia às 06h para pegar comandos novos.

**Vercel:** importe o repositório em vercel.com/new e defina *Root Directory* como `manual`. O `vercel.json` já define build (`npm run build`) e pasta (`dist`). Os comandos se atualizam a cada novo deploy.

## Rodar localmente

```
npm run build
npm run preview
```
