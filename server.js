'use strict';
// Zero-dependency local server: npm start  ->  http://localhost:4173
const http = require('node:http'), fs = require('node:fs'), path = require('node:path');
const { checkReply, DEFAULT_FACTS } = require('./lib/checker');
const port = process.env.PORT || 4173;
http.createServer((req, res) => {
  if (req.method === 'POST' && req.url === '/api/check') {
    let body = ''; req.on('data', c => body += c);
    req.on('end', () => { try { const j = JSON.parse(body || '{}');
      res.writeHead(200, {'content-type':'application/json'});
      res.end(JSON.stringify(checkReply({ draft:j.draft||'', facts:j.facts||DEFAULT_FACTS, previousReplies:j.previousReplies||[], today:j.today||null })));
    } catch(e){ res.writeHead(400,{'content-type':'application/json'}); res.end(JSON.stringify({error:String(e)})); } });
    return;
  }
  const file = req.url === '/checker.js' ? 'lib/checker.js' : 'public/index.html';
  res.writeHead(200, {'content-type': file.endsWith('.js') ? 'text/javascript' : 'text/html; charset=utf-8'});
  res.end(fs.readFileSync(path.join(__dirname, file)));
}).listen(port, () => console.log(`ThikThak running at http://localhost:${port}`));
