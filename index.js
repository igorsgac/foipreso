const express = require('express');
const app = express();

// ---------------------------------------------------------------
// foipreso.com.br - gerador de "prisões" de brincadeira
// GET /                 -> formulário para "prender" alguém
// GET /p?n=NOME&c=CRIME -> ficha da "prisão" (link para compartilhar)
// ---------------------------------------------------------------

const CRIMES = [
    'comeu o último pedaço de pizza sem perguntar',
    'deixou o copo vazio de volta na geladeira',
    'deu spoiler da série no grupo da família',
    'mandou áudio de 7 minutos',
    'ficou online e não respondeu',
    'roubou o carregador e não devolveu',
    'colocou uva-passa no arroz',
    'falou "vou só dar uma passadinha" e ficou 6 horas',
    'cantou no karaokê sem saber a letra',
    'apertou "responder a todos" no e-mail da empresa',
    'chegou atrasado e disse que estava "chegando"',
    'abriu o pacote de biscoito pelo lado errado',
];
const PENAS = [
    '3 dias sem Wi-Fi', 'lavar a louça por uma semana', 'ouvir sertanejo no volume máximo por 2 horas',
    'ficar sem sobremesa até o Natal', 'pagar um açaí pra todo mundo', 'usar o celular com 1% de bateria',
    'assistir o mesmo episódio 10 vezes', 'ficar no grupo da família sem poder silenciar',
];
const FIANCAS = [
    '3 coxinhas', '1 pastel de feira', '2 brigadeiros', 'um abraço sincero', 'R$ 0,50 e um pão de queijo',
    '1 pacote de figurinhas', 'uma rodada de caldo de cana', '5 balas de goma',
];

const esc = (s) => String(s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const limpa = (s, max) => String(s || '').replace(/\s+/g, ' ').trim().slice(0, max);

// Escolha "aleatória" mas fixa para o mesmo nome+crime, assim o link mostra sempre a mesma ficha
function hash(str) {
    let h = 2166136261;
    for (const ch of str) h = Math.imul(h ^ ch.codePointAt(0), 16777619);
    return h >>> 0;
}
const escolhe = (lista, seed) => lista[seed % lista.length];

function iniciais(nome) {
    return nome.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('') || '?';
}

const CSS = `
:root { --bg:#fff7e6; --ink:#1d1a16; --muted:#6b6257; --card:#ffffff; --accent:#ff4d2e; --accent2:#ffcc00; --line:#e9dcc4; }
@media (prefers-color-scheme: dark) { :root { --bg:#17140f; --ink:#f6efe3; --muted:#b3a894; --card:#231f18; --line:#3a3326; } }
* { box-sizing:border-box; }
body { margin:0; background:var(--bg); color:var(--ink); font-family:'Trebuchet MS', system-ui, sans-serif; min-height:100vh; display:flex; flex-direction:column; align-items:center; }
main { width:100%; max-width:520px; padding:24px 16px 32px; flex:1; }
h1 { font-size:clamp(28px,7vw,40px); margin:8px 0 4px; line-height:1.05; }
h1 span { color:var(--accent); }
p.sub { color:var(--muted); margin:0 0 20px; }
.card { background:var(--card); border:3px solid var(--ink); border-radius:18px; padding:20px; box-shadow:6px 6px 0 var(--ink); }
label { display:block; font-weight:bold; margin:14px 0 6px; }
input, textarea { width:100%; font:inherit; font-size:17px; padding:12px; border:2px solid var(--ink); border-radius:10px; background:var(--bg); color:var(--ink); }
textarea { resize:vertical; min-height:70px; }
.row { display:flex; gap:8px; align-items:center; margin-top:6px; }
button, .btn { display:inline-flex; justify-content:center; align-items:center; gap:8px; font:inherit; font-weight:bold; font-size:18px; cursor:pointer; padding:14px 18px; border:3px solid var(--ink); border-radius:12px; background:var(--accent); color:#fff; text-decoration:none; box-shadow:4px 4px 0 var(--ink); transition:transform .1s, box-shadow .1s; }
button:active, .btn:active { transform:translate(3px,3px); box-shadow:1px 1px 0 var(--ink); }
.btn.alt { background:var(--accent2); color:#1d1a16; }
.btn.ghost { background:transparent; color:var(--ink); box-shadow:none; border-width:2px; font-size:15px; padding:8px 12px; }
.full { width:100%; margin-top:18px; }
.sirene { font-size:46px; display:inline-block; animation:pisca .6s infinite alternate; }
@keyframes pisca { from { filter:hue-rotate(0deg); transform:rotate(-8deg); } to { filter:hue-rotate(200deg); transform:rotate(8deg); } }
.cela { position:relative; width:180px; height:200px; margin:6px auto 14px; border-radius:16px; background:repeating-linear-gradient(0deg, var(--line) 0 24px, transparent 24px 48px), var(--bg); border:3px solid var(--ink); overflow:hidden; }
.rosto { position:absolute; inset:auto 0 0; margin:auto; width:130px; height:150px; border-radius:60px 60px 20px 20px; background:var(--accent2); border:3px solid var(--ink); display:flex; align-items:center; justify-content:center; font-size:48px; font-weight:bold; color:#1d1a16; }
.grades { position:absolute; inset:0; display:flex; justify-content:space-around; transition:transform 1.2s cubic-bezier(.6,-0.3,.4,1.3); animation:desce .9s cubic-bezier(.3,1.6,.6,1) both; }
.grades i { width:10px; height:100%; background:linear-gradient(90deg,#555,#bbb,#555); border:1px solid #222; border-radius:5px; }
@keyframes desce { from { transform:translateY(-110%); } }
.solto .grades { transform:translateY(-110%); animation:none; }
.placa { background:var(--ink); color:var(--bg); font-family:'Courier New', monospace; font-weight:bold; text-align:center; padding:8px; border-radius:8px; letter-spacing:2px; margin:0 auto 12px; max-width:260px; }
dl { margin:0; display:grid; grid-template-columns:auto 1fr; gap:8px 12px; }
dt { font-weight:bold; color:var(--muted); }
dd { margin:0; overflow-wrap:anywhere; }
.carimbo { display:inline-block; border:3px solid var(--accent); color:var(--accent); padding:4px 10px; border-radius:8px; font-weight:bold; transform:rotate(-6deg); margin-top:12px; }
.botoes { display:grid; gap:12px; margin-top:18px; }
.aviso { text-align:center; font-size:14px; color:var(--muted); padding:16px; }
.aviso b { color:var(--ink); }
.toast { position:fixed; bottom:20px; left:50%; transform:translateX(-50%); background:var(--ink); color:var(--bg); padding:10px 16px; border-radius:10px; opacity:0; transition:opacity .2s; pointer-events:none; }
.toast.on { opacity:1; }
.confete { position:fixed; top:-20px; width:10px; height:14px; z-index:9; animation:cai linear forwards; }
@keyframes cai { to { transform:translateY(110vh) rotate(720deg); } }
`;

function pagina({ titulo, descricao, corpo, url }) {
    return `<!DOCTYPE html>
<html lang="pt-br">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(descricao)}">
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(descricao)}">
<meta property="og:type" content="website">
${url ? `<meta property="og:url" content="${esc(url)}">` : ''}
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🚨</text></svg>">
<style>${CSS}</style>
</head>
<body>
<main>${corpo}</main>
<footer class="aviso">🤡 <b>É tudo brincadeira!</b> Ninguém foi preso de verdade. Use com amigos que topam a zoeira.</footer>
<div class="toast" id="toast"></div>
</body>
</html>`;
}

app.get('/', (req, res) => {
    const sugestoes = JSON.stringify(CRIMES);
    res.send(pagina({
        titulo: 'Foi Preso! 🚨 Prenda seu amigo (de brincadeira)',
        descricao: 'Escolha um amigo, invente o "crime" e mande o link da ficha policial mais injusta do mundo.',
        corpo: `
<div class="sirene">🚨</div>
<h1>Quem <span>foi preso</span> hoje?</h1>
<p class="sub">Escolha a vítima, invente o "crime" e mande o link. A pena e a fiança a gente decide.</p>
<form class="card" action="/p" method="get" autocomplete="off">
  <label for="n">Nome do meliante</label>
  <input id="n" name="n" maxlength="40" required placeholder="Ex.: Joãozinho do 302">
  <label for="c">Qual foi o crime?</label>
  <textarea id="c" name="c" maxlength="120" required placeholder="Ex.: comeu o último pedaço de pizza"></textarea>
  <div class="row"><button type="button" class="btn ghost" id="sortear">🎲 Sortear um crime</button></div>
  <button class="full" type="submit">🚔 PRENDER!</button>
</form>
<script>
  const crimes = ${sugestoes};
  document.getElementById('sortear').onclick = () => {
    document.getElementById('c').value = crimes[Math.floor(Math.random() * crimes.length)];
  };
</script>`,
    }));
});

app.get('/p', (req, res) => {
    const nome = limpa(req.query.n, 40);
    const crime = limpa(req.query.c, 120);
    if (!nome || !crime) return res.redirect('/');

    const seed = hash(nome.toLowerCase() + '|' + crime.toLowerCase());
    const pena = escolhe(PENAS, seed);
    const fianca = escolhe(FIANCAS, seed >>> 8);
    const ficha = String(seed % 90000 + 10000);
    const url = `${req.protocol}://${req.get('host')}${req.originalUrl}`;
    const titulo = `${nome} foi preso! 🚨`;

    res.send(pagina({
        titulo,
        descricao: `Crime: ${crime}. Fiança: ${fianca}. Clique para ver a ficha (é brincadeira!).`,
        url,
        corpo: `
<div class="sirene">🚨</div>
<h1><span>${esc(nome)}</span> foi preso!</h1>
<p class="sub">Acabou de ser levado(a) para a delegacia da zoeira.</p>
<div class="card" id="ficha">
  <div class="cela"><div class="rosto">${esc(iniciais(nome))}</div><div class="grades"><i></i><i></i><i></i><i></i><i></i></div></div>
  <div class="placa">FICHA Nº ${ficha}</div>
  <dl>
    <dt>Meliante</dt><dd>${esc(nome)}</dd>
    <dt>Crime</dt><dd>${esc(crime)}</dd>
    <dt>Pena</dt><dd>${esc(pena)}</dd>
    <dt>Fiança</dt><dd>${esc(fianca)}</dd>
  </dl>
  <div class="carimbo" id="carimbo">CULPADO(A)</div>
</div>
<div class="botoes">
  <button id="fianca">💸 Pagar a fiança (${esc(fianca)})</button>
  <button class="alt" id="compartilhar">📲 Mandar pro grupo</button>
  <a class="btn ghost" href="/">🚔 Prender outra pessoa</a>
</div>
<script>
  const url = location.href;
  const texto = ${JSON.stringify(`🚨 ${nome} foi preso! Crime: ${crime}. Veja a ficha:`)};
  const toast = (m) => { const t = document.getElementById('toast'); t.textContent = m; t.classList.add('on'); setTimeout(() => t.classList.remove('on'), 2200); };
  document.getElementById('compartilhar').onclick = async () => {
    if (navigator.share) { try { await navigator.share({ title: document.title, text: texto, url }); } catch (e) {} return; }
    window.open('https://wa.me/?text=' + encodeURIComponent(texto + ' ' + url), '_blank');
  };
  document.getElementById('fianca').onclick = (ev) => {
    const ficha = document.getElementById('ficha');
    if (ficha.classList.contains('solto')) return toast('Já tá solto(a)! 🕊️');
    ficha.classList.add('solto');
    document.getElementById('carimbo').textContent = 'SOLTO(A)!';
    ev.currentTarget.textContent = '🕊️ Fiança paga! Livre!';
    const cores = ['#ff4d2e', '#ffcc00', '#2ec4ff', '#7bdc4b', '#c86bff'];
    for (let i = 0; i < 80; i++) {
      const c = document.createElement('div');
      c.className = 'confete';
      c.style.left = Math.random() * 100 + 'vw';
      c.style.background = cores[i % cores.length];
      c.style.animationDuration = 1.5 + Math.random() * 2 + 's';
      c.style.animationDelay = Math.random() * 0.4 + 's';
      document.body.appendChild(c);
      setTimeout(() => c.remove(), 4500);
    }
  };
</script>`,
    }));
});

app.use((req, res) => res.redirect('/'));

const PORT = process.env.PORT || 80;
app.listen(PORT, '0.0.0.0', () => {
    console.log(`foipreso.com.br no ar na porta ${PORT}`);
});
