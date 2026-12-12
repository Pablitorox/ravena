// Lê (sem executar) os blocos `new Command({...})` do código da Ravena e salva metadados
// Uso: RAVENA_SRC=/caminho/ravena-ai npm run meta   (ou: node scripts/extract-meta.js <pasta src/functions> [saida.json])
const fs = require('fs'), path = require('path');
const dir = process.argv[2] || path.join(process.env.RAVENA_SRC || path.join(__dirname, '..', '..', 'ravena-ai'), 'src', 'functions');
const dest = process.argv[3] || path.join(__dirname, '..', 'data', 'code-meta.json');
const out = {};
const files = [];
(function walk(d) {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    if (fs.statSync(p).isDirectory()) walk(p); else if (f.endsWith('.js')) files.push(p);
  }
})(dir);

const STR = String.raw`\s*["'` + '`' + String.raw`]([^"'` + '`' + String.raw`]+)["'` + '`' + ']';
const field = name => new RegExp(String.raw`\b` + name + ':' + STR);

for (const f of files) {
  const s = fs.readFileSync(f, 'utf8');
  let i = 0;
  while ((i = s.indexOf('new Command(', i)) >= 0) {
    const j = s.indexOf('{', i);
    let depth = 0, k = j;
    for (; k < s.length; k++) {
      if (s[k] === '{') depth++;
      else if (s[k] === '}' && !--depth) break;
    }
    const b = s.slice(j, k + 1);
    i = k;
    const g = re => { const m = b.match(re); return m ? m[1] : undefined; };
    const has = re => re.test(b);
    const name = g(field('name'));
    if (!name) continue;
    const m = { file: path.basename(f) };
    const cd = g(/\bcooldown:\s*(\d+)/); if (cd) m.cooldown = cd;
    if (has(/\badminOnly:\s*true/)) m.admin = 1;
    if (has(/\bneedsMedia:\s*true/)) m.media = 1;
    if (has(/\bneedsQuotedMsg:\s*true/)) m.quoted = 1;
    if (has(/\bhidden:\s*true/)) m.hidden = 1;
    if (has(/\bactive:\s*false/)) m.inactive = 1;
    if (has(/\bexclusive:/)) m.exclusive = 1;
    if (has(/\breplyIn(Private|Pvivate):\s*true/)) m.pv = 1;
    if (has(/\bcooldownGrupo:\s*true/)) m.cdGroup = 1;
    for (const [key, fld] of [['trigger', 'trigger'], ['desc', 'description'], ['usage', 'usage'], ['cat', 'category']]) {
      const v = g(field(fld)); if (v) m[key] = v;
    }
    out[name] = Object.assign(out[name] || {}, m);
  }
}
fs.writeFileSync(dest, JSON.stringify(out));
console.log(Object.keys(out).length, 'comandos lidos do código');
