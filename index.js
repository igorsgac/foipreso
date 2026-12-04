const express = require('express');
const url = require('url');
const T = require('./textos');
const app = express();
app.set('trust proxy', true);

// ---------------------------------------------------------------
// foipreso.com.br - Delegacia de São Bento do Mato Seco (zoeira)
//
// Página inicial (foipreso.com.br / www): monta a piada.
// Ficha da pessoa:  jaozin.foipreso.com.br   (precisa do DNS curinga *)
//              ou   foipreso.com.br/jaozin   (funciona sempre)
// Parâmetros do link (todos opcionais):
//   e = boletim | procura | zap   (estilo)
//   g = m | f                     (ele / ela)
//   t = número do crime na lista de textos.js
//   c = texto do crime escrito à mão
//   v = número da variação (troca pena, fiança etc.)
// Sem banco de dados: tudo vem do link.
// ---------------------------------------------------------------

const DOMINIO = (process.env.DOMINIO || 'foipreso.com.br').toLowerCase();
// Quando o DNS curinga (*.foipreso.com.br) estiver pronto, defina SUBDOMINIOS=1 no Render
// para a página inicial gerar links no formato jaozin.foipreso.com.br.
const USA_SUBDOMINIO = process.env.SUBDOMINIOS === '1';
const ESTILOS = ['boletim', 'procura', 'zap'];

const esc = (s) => String(s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const limpa = (s, max) => String(s || '').replace(/\s+/g, ' ').trim().slice(0, max);
const json = (v) => JSON.stringify(v).replace(/</g, '\\u003c');

function hash(str) {
    let h = 2166136261;
    for (const ch of str) h = Math.imul(h ^ ch.codePointAt(0), 16777619);
    return h >>> 0;
}
const escolhe = (lista, seed, salto) => lista[(hash(seed + '#' + salto)) % lista.length];

// Troca os marcadores de textos.js
function preenche(txt, nome, fem) {
    return String(txt)
        .replace(/\{nome\}/g, nome)
        .replace(/\{NOME\}/g, nome.toUpperCase())
        .replace(/\{o\}/g, fem ? 'a' : 'o')
        .replace(/\{O\}/g, fem ? 'A' : 'O')
        .replace(/\{ele\}/g, fem ? 'ela' : 'ele')
        .replace(/(^|[.!?]\s+)(ele|ela)\b/g, (m, a, b) => a + b[0].toUpperCase() + b.slice(1));
}

function subdominio(req) {
    const host = String(req.headers.host || '').split(':')[0].toLowerCase();
    let sub = '';
    if (host.endsWith('.' + DOMINIO)) sub = host.slice(0, -(DOMINIO.length + 1));
    else if (host.endsWith('.localhost')) sub = host.slice(0, -'.localhost'.length); // testes locais
    sub = sub.split('.')[0];
    return sub === 'www' ? '' : sub;
}

function nomeBonito(raw) {
    let txt = raw;
    try { txt = url.domainToUnicode(raw) || raw; } catch (e) {}
    try { txt = decodeURIComponent(txt); } catch (e) {}
    return limpa(txt.replace(/[-_+]+/g, ' '), 30)
        .split(' ').map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join(' ');
}

// Palpite de ele/ela pelo nome (a página de montar deixa trocar)
const FEM = /(a|ide|ice|iz|ene|ine|ise|ele|elle|ilde|eth|ute|ah)$/i;
const pareceFeminino = (nome) => FEM.test(nome.split(' ')[0]);

// ------------------------------- CSS -------------------------------
const CSS = `
*{box-sizing:border-box}
html,body{margin:0}
body{font-family:Nunito,system-ui,sans-serif;min-height:100vh;display:flex;flex-direction:column;align-items:center;background:#2b2b2b}
main{width:100%;max-width:480px;min-height:100vh;position:relative;display:flex;flex-direction:column}
.aviso{font-size:12.5px;text-align:center;padding:12px 16px 90px;opacity:.85}
.botoes{position:fixed;bottom:0;left:50%;transform:translateX(-50%);width:100%;max-width:480px;display:flex;gap:8px;padding:10px 12px calc(10px + env(safe-area-inset-bottom));z-index:5}
.botoes button,.botoes a{flex:1;font:inherit;font-weight:900;font-size:14px;padding:13px 6px;border-radius:10px;cursor:pointer;text-align:center;text-decoration:none;border:2px solid #2a2418}
.extras{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;padding:0 16px}
.extras a{font-size:13px;font-weight:700;padding:7px 12px;border-radius:20px;text-decoration:none;border:2px solid currentColor}
.toast{position:fixed;bottom:84px;left:50%;transform:translateX(-50%);background:#111;color:#fff;padding:10px 16px;border-radius:10px;opacity:0;transition:opacity .2s;pointer-events:none;z-index:9;font-size:14px}
.toast.on{opacity:1}
.confete{position:fixed;top:-20px;width:10px;height:14px;z-index:8;animation:cai linear forwards}
@keyframes cai{to{transform:translateY(110vh) rotate(720deg)}}
@keyframes bate{0%{transform:scale(3) rotate(-14deg);opacity:0}60%{transform:scale(.9) rotate(-14deg);opacity:1}100%{transform:scale(1) rotate(-14deg)}}

/* ---------- Boletim ---------- */
body.boletim{background:#cfc3a5}
.boletim main{background:#e9e0c9;color:#2a2418;font-family:'Special Elite',monospace}
.bo{padding:20px 18px 10px;position:relative}
.bo .topo{text-align:center;border-bottom:2px dashed #7a6a4f;padding-bottom:10px}
.bo .brasao{font-size:34px}
.bo h2{font-size:15px;margin:4px 0 0;letter-spacing:1px;text-transform:uppercase}
.bo h3{font-size:12px;margin:2px 0 0;font-weight:normal}
.bo .tit{font-family:Rye,serif;font-size:28px;color:#a3241a;text-align:center;margin:14px 0 4px;line-height:1.1}
.bo .num{text-align:center;font-size:12px;margin-bottom:12px}
.bo .foto{float:right;width:100px;height:124px;border:2px solid #2a2418;background:#cfc3a5 repeating-linear-gradient(0deg,transparent 0 18px,#b9ac8c 18px 20px);margin:0 0 6px 10px;position:relative;text-align:center;font-size:54px;padding-top:14px}
.bo .foto span{position:absolute;bottom:0;left:0;right:0;background:#2a2418;color:#e9e0c9;font-size:10px;padding:2px}
.bo p{font-size:14px;line-height:1.5;margin:0 0 10px}
.bo u{font-weight:bold}
.bo .campo{font-size:14px;margin:6px 0;clear:both;line-height:1.45}
.bo .carimbo{display:inline-block;margin:14px 0 0 auto;float:right;border:4px double #b3241a;color:#b3241a;font-family:Rye;font-size:24px;padding:4px 12px;transform:rotate(-14deg);animation:bate .5s .6s both}
.bo .carimbo.solto{border-color:#1f8a4c;color:#1f8a4c}
.bo .ass{margin-top:22px;font-family:Caveat,cursive;font-size:30px;color:#1b3a8a;line-height:.8;clear:both}
.bo .ass small{display:block;font-family:'Special Elite';font-size:11px;color:#2a2418;border-top:1px solid #2a2418;padding-top:4px;width:220px}
.boletim .aviso{color:#2a2418}
.boletim .botoes{background:#e9e0c9ee}
.boletim .botoes button{background:#2a2418;color:#e9e0c9}
.boletim .botoes .g{background:#1f8a4c;color:#fff;border-color:#14693a}
.boletim .extras a{color:#2a2418}

/* ---------- Procura-se ---------- */
body.procura{background:#3f2814}
.procura main{background:#6b4423 repeating-linear-gradient(90deg,#6b4423 0 60px,#5e3b1e 60px 62px,#734a27 62px 120px);color:#f3e3b8}
.wanted{padding:22px 18px 10px;position:relative}
.poster{background:#f3e3b8;border-radius:4px;padding:18px 16px 18px;text-align:center;box-shadow:0 8px 20px #0007;transform:rotate(-1.5deg);position:relative;color:#3b2412}
.poster:before,.poster:after{content:"";position:absolute;top:8px;width:14px;height:14px;border-radius:50%;background:#c0392b;box-shadow:0 2px 2px #0006}
.poster:before{left:10px}.poster:after{right:10px}
.poster .pr{font-family:Rye;font-size:clamp(30px,10vw,42px);line-height:1;letter-spacing:2px}
.poster .viva{font-family:Rye;font-size:14px;margin:6px 0 12px}
.poster .ft{width:180px;height:160px;margin:0 auto;border:4px solid #3b2412;background:#d9c08b;display:flex;align-items:center;justify-content:center;font-size:86px;position:relative;overflow:hidden}
.poster .ft .selo{position:absolute;inset:auto -30px 40px;background:#1f8a4c;color:#fff;font-family:Rye;font-size:16px;padding:4px;transform:rotate(-20deg);display:none}
.poster.solto .ft .selo{display:block;animation:bate .4s both}
.poster .nm{font-family:Rye;font-size:clamp(28px,10vw,40px);margin:12px 0 2px;color:#8b1a10;overflow-wrap:anywhere;line-height:1.05}
.poster .vulgo{font-style:italic;font-size:14px;margin-bottom:10px}
.poster .cr{font-size:15px;line-height:1.4;font-weight:700;margin:0 0 12px}
.poster .rec{font-family:Rye;font-size:17px;border-top:2px solid #3b2412;border-bottom:2px solid #3b2412;padding:6px 0}
.poster .rec span{display:block;font-family:Nunito;font-weight:900;font-size:18px;color:#8b1a10}
.poster .rodape{font-size:11.5px;margin-top:8px}
.bilhete{margin:22px 0 0 auto;width:210px;background:#fff59d;padding:10px 12px;font-family:Caveat,cursive;font-size:21px;line-height:1.05;transform:rotate(3deg);box-shadow:0 4px 10px #0006;color:#333}
.procura .aviso{color:#f3e3b8}
.procura .botoes{background:#3f2814ee}
.procura .botoes button{background:#f3e3b8;color:#3b2412}
.procura .botoes .g{background:#25d366;color:#fff;border-color:#128c3e}
.procura .extras a{color:#f3e3b8}

/* ---------- Zap ---------- */
body.zap{background:#0b141a}
.zap main{background:#efe7dd;color:#111}
.zhead{background:#075e54;color:#fff;padding:12px;display:flex;gap:10px;align-items:center;position:sticky;top:0;z-index:4}
.zhead .av{width:42px;height:42px;border-radius:50%;background:#ffd54f;display:flex;align-items:center;justify-content:center;font-size:22px;flex:none}
.zhead b{display:block;font-size:16px}.zhead small{font-size:12px;opacity:.85}
.zmsgs{padding:12px 10px;display:flex;flex-direction:column;gap:7px;font-size:14.5px}
.m{max-width:86%;background:#fff;padding:6px 9px 4px;border-radius:8px;box-shadow:0 1px 1px #0002;line-height:1.38;opacity:0;animation:chega .3s forwards}
@keyframes chega{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.m .who{font-weight:900;font-size:12.5px}
.m .fw{font-size:11.5px;color:#888;font-style:italic}
.m .t{font-size:10.5px;color:#888;text-align:right}
.m.me{align-self:flex-end;background:#dcf8c6}
.dia{align-self:center;background:#e1f2fb;font-size:12px;padding:4px 10px;border-radius:6px;color:#444}
.digitando{font-size:12px;color:#666;font-style:italic;padding:0 4px}
.ficha{background:#fff;border:2px solid #c62828;border-radius:8px;padding:8px;margin-top:4px;font-size:13.5px}
.ficha .h{background:#c62828;color:#fff;font-weight:900;text-align:center;margin:-8px -8px 6px;padding:5px;border-radius:5px 5px 0 0}
.ficha .row{display:flex;gap:8px;align-items:center}
.ficha .ph{width:58px;height:68px;flex:none;background:#ffcc80;border:2px solid #333;font-size:34px;display:flex;align-items:center;justify-content:center;background-image:repeating-linear-gradient(90deg,transparent 0 10px,#555 10px 13px)}
.audio{display:flex;align-items:center;gap:6px;min-width:210px}
.audio .wave{flex:1;height:18px;background:repeating-linear-gradient(90deg,#8696a0 0 2px,transparent 2px 5px)}
.zap .aviso{color:#555}
.zap .botoes{background:#f0f0f0ee}
.zap .botoes button{background:#075e54;color:#fff;border-color:#075e54;border-radius:24px}
.zap .botoes .g{background:#25d366;border-color:#25d366}
.zap .extras a{color:#075e54}

/* ---------- Montar ---------- */
body.montar{background:#fdf6e3}
.montar main{background:#fdf6e3;color:#2b2b2b;padding:20px 16px 110px}
.montar h1{font-size:28px;margin:4px 0 2px;font-weight:900;line-height:1.1}
.montar h1 span{color:#c62828}
.montar .s{font-size:14px;color:#6b6257;margin:0 0 10px}
.lb{font-weight:900;font-size:14px;margin:16px 0 6px;display:block}
.inp,textarea,select{width:100%;font:inherit;font-size:16px;border:2px solid #2b2b2b;border-radius:10px;background:#fff;padding:10px 12px;color:#2b2b2b}
textarea{min-height:104px;resize:vertical;line-height:1.4}
.chips{display:flex;gap:6px;flex-wrap:wrap}
.chip{font:inherit;border:2px solid #2b2b2b;border-radius:20px;padding:7px 12px;font-size:14px;font-weight:700;background:#fff;cursor:pointer;color:#2b2b2b}
.chip.on{background:#ffcc00}
.linha{display:flex;gap:8px;margin-top:8px}
.linha select{flex:1;font-size:14px}
.dado{font:inherit;font-weight:900;background:#ffcc00;border:2px solid #2b2b2b;border-radius:10px;padding:8px 12px;cursor:pointer}
.prev{margin-top:16px;border:3px dashed #c62828;border-radius:12px;padding:12px;background:#fff}
.prev .pl{font-size:11px;font-weight:900;color:#c62828;letter-spacing:1px}
.prev .pt{font-family:Rye,serif;font-size:22px;color:#c62828;margin:2px 0 4px}
.prev p{font-size:14px;margin:0;line-height:1.4}
.link{margin-top:12px;background:#2b2b2b;color:#fff;border-radius:10px;padding:10px 12px;font-size:13px;word-break:break-all}
.link b{color:#ffcc00}
.montar .botoes{background:#fdf6e3ee}
.montar .botoes button{background:#c62828;color:#fff;font-size:17px;padding:15px;box-shadow:4px 4px 0 #2b2b2b;border-width:3px}
.montar .aviso{padding:20px 0 0;color:#6b6257}
`;

const AVISO = '🤡 <b>É tudo brincadeira!</b> Ninguém foi preso de verdade e a Delegacia de São Bento do Mato Seco não existe. Use com quem topa a zoeira.';

function pagina({ classe, titulo, descricao, corpo, botoes = '', script = '' }) {
    return `<!DOCTYPE html>
<html lang="pt-br">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(descricao)}">
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(descricao)}">
<meta property="og:type" content="website">
<meta name="theme-color" content="#2a2418">
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🚨</text></svg>">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Caveat:wght@700&family=Nunito:wght@400;700;900&family=Rye&family=Special+Elite&display=swap" rel="stylesheet">
<style>${CSS}</style>
</head>
<body class="${classe}">
<main>${corpo}<div class="aviso">${AVISO}</div></main>
${botoes}
<div class="toast" id="toast"></div>
<script>
const toast=(m)=>{const t=document.getElementById('toast');t.textContent=m;t.classList.add('on');setTimeout(()=>t.classList.remove('on'),2400)};
function confete(){const c=['#ff4d2e','#ffcc00','#2ec4ff','#7bdc4b','#c86bff'];for(let i=0;i<90;i++){const d=document.createElement('div');d.className='confete';d.style.left=Math.random()*100+'vw';d.style.background=c[i%c.length];d.style.animationDuration=1.5+Math.random()*2+'s';d.style.animationDelay=Math.random()*.4+'s';document.body.appendChild(d);setTimeout(()=>d.remove(),4500)}}
${script}
</script>
</body>
</html>`;
}

// ------------------------- Ficha de prisão -------------------------
function montaCaso(nomeRaw, q) {
    const nome = nomeBonito(nomeRaw);
    const fem = q.g === 'f' ? true : q.g === 'm' ? false : pareceFeminino(nome);
    const estilo = ESTILOS.includes(q.e) ? q.e : 'boletim';
    const v = Math.max(0, Math.min(999, parseInt(q.v, 10) || 0));
    const seed = nome.toLowerCase() + '|' + v;
    const P = (txt) => preenche(txt, nome, fem);

    const t = parseInt(q.t, 10);
    let crime;
    if (q.c) crime = limpa(q.c, 280);
    else if (t >= 1 && t <= T.crimes.length) crime = P(T.crimes[t - 1]);
    else crime = P(escolhe(T.crimes, seed, 'crime'));

    return {
        nome, fem, estilo, v, crime, P,
        numero: String(hash(seed) % 9000 + 1000).padStart(4, '0'),
        chegada: P(escolhe(T.chegadas, seed, 'chegada')),
        depoimento: P(escolhe(T.depoimentos, seed, 'dep')),
        pena: P(escolhe(T.penas, seed, 'pena')),
        fianca: P(escolhe(T.fiancas, seed, 'fianca')),
        obs: P(escolhe(T.observacoes, seed, 'obs')),
        vulgo: P(escolhe(T.vulgos, seed, 'vulgo')),
        manchete: P(escolhe(T.manchetes, seed, 'manchete')),
        rosto: escolhe(fem ? ['👩', '👵', '👩‍🦱', '👱‍♀️', '👩‍🦰'] : ['😬', '😅', '🧔', '👴', '😳', '🤠'], seed, 'rosto'),
    };
}

function linkVariacao(req, k, mudancas) {
    const q = new URLSearchParams(req.query);
    for (const [a, b] of Object.entries(mudancas)) q.set(a, b);
    return '?' + q.toString();
}

function botoesFicha(k, textoFianca) {
    return `<div class="botoes"><button id="bt-fianca">💸 Pagar fiança</button><button class="g" id="bt-zap">📲 Mandar no zap</button></div>`;
}

function scriptFicha(k) {
    const texto = `🚨 ${k.nome} foi pres${k.fem ? 'a' : 'o'}! ${k.crime} Veja a ficha:`;
    return `
const texto=${json(texto)};
document.getElementById('bt-zap').onclick=async()=>{const url=location.href;if(navigator.share){try{await navigator.share({title:document.title,text:texto,url})}catch(e){}return}window.open('https://wa.me/?text='+encodeURIComponent(texto+' '+url),'_blank')};
document.getElementById('bt-fianca').onclick=(ev)=>{
  if(document.body.dataset.solto)return toast(${json(`Já tá solt${k.fem ? 'a' : 'o'}! 🕊️`)});
  document.body.dataset.solto=1;
  ev.currentTarget.textContent='🕊️ Fiança paga!';
  const c=document.getElementById('carimbo');if(c){c.textContent=c.dataset.solto;c.classList.add('solto');c.style.animation='none';void c.offsetWidth;c.style.animation='';}
  const p=document.querySelector('.poster');if(p)p.classList.add('solto');
  const z=document.getElementById('zmsgs');if(z){const m=document.createElement('div');m.className='m';m.innerHTML=${json(`<div class="who" style="color:#2e7d32">Delegado Zé Bento</div>Recebi a fiança: ${esc(k.fianca)} Pode soltar ${k.fem ? 'a' : 'o'} ${esc(k.nome)}. Mas tô de olho 👀<div class="t">agora</div>`)};z.appendChild(m);m.scrollIntoView({behavior:'smooth'})}
  toast(${json(`${k.nome} tá solt${k.fem ? 'a' : 'o'}! 🎉`)});confete();
};`;
}

function extras(req, k) {
    const outros = ESTILOS.filter((e) => e !== k.estilo);
    const nomes = { boletim: '📜 Ver como boletim', procura: '🤠 Ver como cartaz', zap: '💬 Ver como zap' };
    return `<div class="extras">${outros.map((e) => `<a href="${esc(linkVariacao(req, k, { e }))}">${nomes[e]}</a>`).join('')}
<a href="${esc(linkVariacao(req, k, { v: k.v + 1 }))}">🎲 Outra versão</a><a href="${esc(raizUrl(req))}">🚔 Prender outra pessoa</a></div>`;
}

function raizUrl(req) {
    const host = String(req.headers.host || DOMINIO);
    const sub = subdominio(req);
    const base = sub ? host.slice(host.indexOf('.') + 1) : host;
    return `${req.protocol}://${base}/`;
}

function dataExtenso() {
    const d = new Date();
    const f = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', day: 'numeric', month: 'long', year: 'numeric' }).formatToParts(d);
    const g = (t) => f.find((p) => p.type === t).value;
    return `Aos ${g('day')} dias do mês de ${g('month')} de ${g('year')}`;
}

function htmlBoletim(req, k) {
    const ad = k.fem ? 'a' : 'o';
    return `<div class="bo">
 <div class="topo"><div class="brasao">🐔⭐🐔</div><h2>${esc(T.delegacia)}</h2><h3>Plantão 24h (exceto no horário da novela)</h3></div>
 <div class="tit">BOLETIM DE OCORRÊNCIA</div>
 <div class="num">Nº ${k.numero}/${new Date().getFullYear()} · Escrivã: Dona Cida</div>
 <div class="foto">${k.rosto}<span>${esc(k.nome.toUpperCase())} · ${k.numero}</span></div>
 <p>${dataExtenso()}, compareceu a esta delegacia ${ad} cidadã${k.fem ? '' : 'o'} <u>${esc(k.nome.toUpperCase())}</u>, ${esc(k.chegada)}.</p>
 <p>Consta que ${esc(k.crime)}</p>
 <div class="campo"><u>Depoimento:</u> ${esc(k.depoimento)}</div>
 <div class="campo"><u>Pena:</u> ${esc(k.pena)}</div>
 <div class="campo"><u>Fiança:</u> ${esc(k.fianca)}</div>
 <div class="campo"><u>Obs. do delegado:</u> ${esc(k.obs)}</div>
 <div class="carimbo" id="carimbo" data-solto="LIBERAD${k.fem ? 'A' : 'O'}">CULPAD${k.fem ? 'A' : 'O'}</div>
 <div class="ass">Zé Bento<small>Delegado Zé Bento · 32 anos sem resolver nada antes do almoço</small></div>
</div>${extras(req, k)}`;
}

function htmlProcura(req, k) {
    return `<div class="wanted">
 <div class="poster">
  <div class="pr">PROCURA-SE</div>
  <div class="viva">VIV${k.fem ? 'A' : 'O'}, DE PREFERÊNCIA DEPOIS DO ALMOÇO</div>
  <div class="ft">${k.rosto}<div class="selo">FIANÇA PAGA</div></div>
  <div class="nm">${esc(k.nome.toUpperCase())}</div>
  <div class="vulgo">vulgo "${esc(k.vulgo)}"</div>
  <p class="cr">${esc(k.crime)}</p>
  <div class="rec">RECOMPENSA<span>${esc(k.fianca)}</span></div>
  <div class="rodape">${esc(T.delegacia)} · Viu? Grita o Tonho.</div>
 </div>
 <div class="bilhete">Obs: ${esc(k.obs)} — Zé Bento</div>
</div>${extras(req, k)}`;
}

function htmlZap(req, k) {
    const h = hash(k.nome) % 3 + 6;
    const hr = (m) => `0${h}:${String(m).padStart(2, '0')}`;
    let atraso = 0;
    const msg = (quem, cor, corpo, min, cls = '') => {
        atraso += 0.35;
        return `<div class="m ${cls}" style="animation-delay:${atraso.toFixed(2)}s">${quem ? `<div class="who" style="color:${cor}">${quem}</div>` : ''}${corpo}<div class="t">${hr(min)}${cls ? ' ✓✓' : ''}</div></div>`;
    };
    const ao = k.fem ? 'A' : 'O';
    return `<div class="zhead"><div class="av">🚔</div><div><b>Delegacia SB 🚔🐔</b><small>Zé Bento, Dona Cida, Tonho, Biscoito 🐶</small></div></div>
<div class="zmsgs" id="zmsgs">
 <div class="dia">HOJE</div>
 ${msg('Soldado Tonho', '#1565c0', `PEGAMO ${ao} ${esc(k.nome.toUpperCase())} 🚨🚨🚨`, 12)}
 ${msg('Soldado Tonho', '#1565c0', esc(k.crime), 12)}
 ${msg('Dona Cida', '#6a1b9a', '<div class="audio">▶️<div class="wave"></div>2:47</div>', 13)}
 ${msg('Delegado Zé Bento', '#2e7d32', esc(k.obs), 20)}
 ${msg(`${esc(k.nome)}`, '#e65100', `<div class="fw">↪ Encaminhada</div>${esc(k.depoimento)}`, 21)}
 ${msg('Dona Cida', '#6a1b9a', `já tá datilografado 👇<div class="ficha"><div class="h">🚨 ${esc(k.nome.toUpperCase())} FOI PRES${ao} 🚨</div><div class="row"><div class="ph">${k.rosto}</div><div><b>Pena:</b> ${esc(k.pena)}<br><b>Fiança:</b> ${esc(k.fianca)}</div></div></div>`, 22)}
 ${msg('Biscoito 🐶', '#e65100', 'au', 22)}
 ${msg('', '', 'kkkkkkk eu sabia 😂', 23, 'me')}
</div>${extras(req, k)}`;
}

function ficha(req, res, nomeRaw) {
    const k = montaCaso(nomeRaw, req.query);
    if (!k.nome) return res.redirect('/');
    const corpo = { boletim: htmlBoletim, procura: htmlProcura, zap: htmlZap }[k.estilo](req, k);
    res.send(pagina({
        classe: k.estilo,
        titulo: `🚨 ${k.nome} foi pres${k.fem ? 'a' : 'o'}!`,
        descricao: `${k.crime} Fiança: ${k.fianca}`,
        corpo,
        botoes: botoesFicha(k),
        script: scriptFicha(k),
    }));
}

// --------------------------- Montar a piada ---------------------------
function montar(req, res) {
    const dados = { crimes: T.crimes, dominio: DOMINIO, subdominio: USA_SUBDOMINIO };
    res.send(pagina({
        classe: 'montar',
        titulo: 'Foi Preso! 🚨 Delegacia da zoeira',
        descricao: 'Prenda seu amigo (de brincadeira) na Delegacia de São Bento do Mato Seco e mande o link no grupo.',
        corpo: `
<div style="font-size:40px">🚨</div>
<h1>Quem <span>foi preso</span> hoje?</h1>
<p class="s">${esc(T.delegacia)} · plantão da zoeira</p>
<label class="lb" for="n">1. Nome do meliante</label>
<input class="inp" id="n" maxlength="30" placeholder="Ex.: jaozin" autocomplete="off">
<div class="linha chips" id="gen"><button class="chip on" data-g="m">Ele</button><button class="chip" data-g="f">Ela</button></div>
<span class="lb">2. Estilo</span>
<div class="chips" id="est"><button class="chip on" data-e="boletim">📜 Boletim</button><button class="chip" data-e="procura">🤠 Procura-se</button><button class="chip" data-e="zap">💬 Zap</button></div>
<label class="lb" for="c">3. O crime (escolha, sorteie ou escreva do seu jeito)</label>
<div class="linha"><select id="lista"></select><button class="dado" id="dado">🎲</button></div>
<textarea id="c" maxlength="280" style="margin-top:8px"></textarea>
<div class="prev"><div class="pl">PRÉVIA</div><div class="pt" id="pt"></div><p id="pp"></p></div>
<div class="link">🔗 <span id="lk"></span></div>`,
        botoes: '<div class="botoes"><button id="go">🚔 PRENDER E COPIAR LINK</button></div>',
        script: `
const D=${json(dados)};
let g='m',e='boletim',t=1,editado=false;
const $=(id)=>document.getElementById(id);
const slug=(s)=>s.normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,30);
const bonito=(s)=>s.replace(/-/g,' ').replace(/\\b\\w/g,(c)=>c.toUpperCase());
const preenche=(txt,nome)=>txt.replace(/\\{nome\\}/g,nome).replace(/\\{NOME\\}/g,nome.toUpperCase()).replace(/\\{o\\}/g,g==='f'?'a':'o').replace(/\\{O\\}/g,g==='f'?'A':'O').replace(/\\{ele\\}/g,g==='f'?'ela':'ele');
D.crimes.forEach((c,i)=>{const o=document.createElement('option');o.value=i+1;o.textContent=(i+1)+'. '+c.replace(/\\{nome\\} /,'').replace(/\\{o\\}/g,'o').slice(0,60)+'…';$('lista').appendChild(o)});
function nome(){return bonito(slug($('n').value))||'Jaozin'}
function link(){
  const s=slug($('n').value)||'jaozin';
  const q=new URLSearchParams({e,g});
  if(editado)q.set('c',$('c').value.trim());else q.set('t',t);
  const host=location.host.replace(/^www\\./,'');
  return D.subdominio?location.protocol+'//'+s+'.'+host+'/?'+q:location.protocol+'//'+host+'/'+s+'?'+q;
}
function atualiza(){
  if(!editado)$('c').value=preenche(D.crimes[t-1],nome());
  $('pt').textContent=nome().toUpperCase()+' FOI PRES'+(g==='f'?'A':'O')+'!';
  $('pp').textContent=$('c').value;
  $('lk').textContent=link().replace(/^https?:\\/\\//,'');
}
function chips(id,attr,cb){$(id).querySelectorAll('.chip').forEach((b)=>b.onclick=()=>{$(id).querySelectorAll('.chip').forEach((x)=>x.classList.remove('on'));b.classList.add('on');cb(b.dataset[attr]);atualiza()})}
chips('gen','g',(v)=>g=v);chips('est','e',(v)=>e=v);
$('n').oninput=()=>{if(!$('n').dataset.gmexeu){const f=/(a|ide|ice|iz|ene|ine|ise|ele|elle|ilde|eth|ute|ah)$/i.test(nome().split(' ')[0]);g=f?'f':'m';$('gen').querySelectorAll('.chip').forEach((x)=>x.classList.toggle('on',x.dataset.g===g))}atualiza()};
$('gen').addEventListener('click',()=>$('n').dataset.gmexeu=1);
$('lista').onchange=()=>{t=+$('lista').value;editado=false;atualiza()};
$('dado').onclick=()=>{t=1+Math.floor(Math.random()*D.crimes.length);$('lista').value=t;editado=false;atualiza()};
$('c').oninput=()=>{editado=true;atualiza()};
$('go').onclick=async()=>{const l=link();try{await navigator.clipboard.writeText(l);toast('Link copiado! 📋')}catch(err){}setTimeout(()=>location.href=l,600)};
t=1+Math.floor(Math.random()*D.crimes.length);$('lista').value=t;atualiza();`,
    }));
}

// ------------------------------- Rotas -------------------------------
app.get('/favicon.ico', (req, res) => res.status(204).end());
app.get('/robots.txt', (req, res) => res.type('text').send('User-agent: *\nDisallow: /\nAllow: /$\n'));

app.get('/', (req, res) => {
    const sub = subdominio(req);
    return sub ? ficha(req, res, sub) : montar(req, res);
});

app.get('/:nome', (req, res) => {
    if (subdominio(req)) return res.redirect('/');
    return ficha(req, res, req.params.nome);
});

app.use((req, res) => res.redirect('/'));

const PORT = process.env.PORT || 80;
app.listen(PORT, '0.0.0.0', () => {
    console.log(`foipreso.com.br no ar na porta ${PORT} (subdomínios: ${USA_SUBDOMINIO ? 'sim' : 'não'})`);
});
