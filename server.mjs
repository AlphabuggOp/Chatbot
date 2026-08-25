import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const port = process.env.PORT || 3000;
const mime = { '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.svg':'image/svg+xml', '.json':'application/json' };

async function generateWithOpenAI(message, apiKey, model) {
  if (!apiKey) throw new Error('An OpenAI API key is required. Add one in the API key panel.');
  const instructions = `You are CodeLab, an expert frontend engineer. Build a small, beautiful, self-contained browser project from the user's request. Return ONLY valid JSON with this shape: {"reply":"short friendly summary","files":{"index.html":"...","style.css":"...","app.js":"..."}}. Include index.html and use relative local assets only. Do not use markdown fences. Keep each file concise, functional, responsive, and safe to render inside an iframe.`;
  const response = await fetch('https://api.openai.com/v1/responses', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({ model: model || process.env.OPENAI_MODEL || 'gpt-4.1-mini', instructions, input: message, temperature: 0.7 })
  });
  if (!response.ok) throw new Error(`OpenAI request failed: ${response.status}`);
  const payload = await response.json();
  const output = payload.output_text || payload.output?.flatMap(x => x.content || []).map(x => x.text || '').join('');
  const cleaned = output.trim().replace(/^```json\s*/i, '').replace(/\s*```$/, '');
  const project = JSON.parse(cleaned);
  if (!project.files?.['index.html']) throw new Error('OpenAI returned no index.html');
  return project;
}

function buildReply(message) {
  const lower = message.toLowerCase();
  let files = {};
  if (lower.includes('portfolio') || lower.includes('landing') || lower.includes('page')) {
    files = {
      'index.html': `<!doctype html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8" />\n  <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n  <title>Nova — Creative studio</title>\n  <link rel="stylesheet" href="style.css" />\n</head>\n<body>\n  <main class="hero">\n    <nav><b>NOVA</b><a href="#work">Work</a><a href="#about">About</a><button>Let's talk ↗</button></nav>\n    <div class="eyebrow">Independent creative studio · 2024</div>\n    <h1>Ideas made<br/><em>visible.</em></h1>\n    <p>We build magnetic brands and digital experiences for people with something to say.</p>\n    <a class="pill" href="#work">Explore our work <span>↓</span></a>\n  </main>\n  <section id="work"><span>SELECTED WORK</span><h2>Built to leave<br/>a mark.</h2><div class="cards"><article>01<br/><b>Afterlight</b><small>Identity & Digital</small></article><article>02<br/><b>Mora</b><small>Commerce</small></article></div></section>\n</body>\n</html>`,
      'style.css': `@import url('https://fonts.googleapis.com/css2?family=DM+Mono&family=Manrope:wght@400;500;700;800&family=Playfair+Display:ital,wght@0,600;1,600&display=swap');\n*{box-sizing:border-box}body{margin:0;background:#f5f2ed;color:#161513;font-family:Manrope,sans-serif}.hero{min-height:100vh;padding:28px 6vw;position:relative;background:radial-gradient(circle at 85% 15%,#f6a36d 0,transparent 20%),#e7e4d8}nav{display:flex;align-items:center;gap:28px;font-size:12px}nav b{font-size:18px;letter-spacing:3px;margin-right:auto}nav a{color:inherit;text-decoration:none}button{border:1px solid #161513;border-radius:99px;background:transparent;padding:11px 17px}.eyebrow{font:11px 'DM Mono';margin-top:16vh;text-transform:uppercase;letter-spacing:.1em}h1{font-size:clamp(64px,11vw,160px);line-height:.86;letter-spacing:-.08em;margin:24px 0}h1 em{font-family:'Playfair Display';font-weight:600}p{max-width:370px;font-size:16px;line-height:1.65}.pill{display:inline-flex;gap:42px;margin-top:24px;padding:15px 18px;border-radius:99px;background:#161513;color:white;text-decoration:none;font-size:13px}.pill span{color:#f6a36d}section{padding:110px 6vw}section>span{font:11px 'DM Mono';letter-spacing:.1em}h2{font-size:clamp(44px,7vw,100px);line-height:.95;letter-spacing:-.07em;margin:25px 0 60px}.cards{display:grid;grid-template-columns:1fr 1fr;gap:16px}.cards article{min-height:260px;padding:24px;background:#c6d8d3;font:12px 'DM Mono';display:flex;flex-direction:column}.cards article+article{background:#d7c4d8}.cards b{font:700 34px Manrope;margin:auto 0 7px}.cards small{font:11px Manrope}@media(max-width:600px){nav a{display:none}.cards{grid-template-columns:1fr}}`
    };
  } else {
    files = {
      'index.html': `<!doctype html>\n<html><head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><title>Focus Timer</title><link rel="stylesheet" href="style.css"/></head><body><main><p class="label">DEEP WORK</p><h1 id="time">25:00</h1><div class="ring"><button id="toggle">Start focus</button></div><p id="status">Ready when you are.</p></main><script src="app.js"></script></body></html>`,
      'style.css': `@import url('https://fonts.googleapis.com/css2?family=DM+Mono&family=Manrope:wght@500;700&display=swap');*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;background:#131315;color:#f4f1ea;font-family:Manrope}main{text-align:center}.label{font:11px 'DM Mono';letter-spacing:.18em;color:#aaa59c}h1{font-size:clamp(70px,16vw,150px);letter-spacing:-.08em;margin:18px}.ring{width:184px;height:184px;border:1px solid #434240;border-radius:50%;display:grid;place-items:center;margin:0 auto;background:radial-gradient(circle,#252526,transparent 65%)}button{border:0;border-radius:99px;padding:14px 21px;background:#e7ff6b;color:#171715;font:700 12px Manrope;cursor:pointer}#status{color:#aaa59c;font-size:13px;margin-top:27px}`,
      'app.js': `let seconds=25*60, timer; const time=document.querySelector('#time'), button=document.querySelector('#toggle'), status=document.querySelector('#status');function render(){time.textContent=String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0')}button.onclick=()=>{if(timer){clearInterval(timer);timer=null;button.textContent='Resume focus';status.textContent='Timer paused.'}else{button.textContent='Pause';status.textContent='Stay with it.';timer=setInterval(()=>{if(seconds>0){seconds--;render()}else{clearInterval(timer);button.textContent='Done';status.textContent='Beautiful work.'}},1000)}};render();`
    };
  }
  return { reply: 'I built a focused starter and split it into clean, editable files. The preview is live—tell me what you’d like to refine next.', files };
}

http.createServer(async (req,res) => {
  if (req.method === 'POST' && req.url === '/api/chat') {
    let body=''; req.on('data', d=>body+=d); req.on('end', async ()=>{ try { const {message='', apiKey='', model=''}=JSON.parse(body); if (!message.trim()) throw new Error('A prompt is required'); const project = await generateWithOpenAI(message, apiKey, model); res.writeHead(200,{'Content-Type':'application/json'}); res.end(JSON.stringify({ ...project, provider: 'openai' })); } catch (error) { res.writeHead(500,{'Content-Type':'application/json'}); res.end(JSON.stringify({ error: error.message || 'Unable to build project' })); } }); return;
  }
  const url = req.url === '/' ? '/index.html' : req.url.split('?')[0];
  const file = normalize(join(process.cwd(),'public',url));
  if (!file.startsWith(join(process.cwd(),'public'))) return res.writeHead(403).end();
  try { const data=await readFile(file); res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream','Cache-Control':'no-store, max-age=0'});res.end(data); } catch { res.writeHead(404).end('Not found'); }
}).listen(port,'0.0.0.0',()=>console.log(`CodeLab running on ${port}`));
