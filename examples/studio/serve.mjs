import { createServer } from 'node:http';
import { buildStudio } from './offline.mjs';

const html=buildStudio();
const server=createServer((req,res)=>{
  if (req.method!=='GET' || req.url!=='/') return res.writeHead(404).end();
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store',
    'Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline' data:; frame-ancestors 'none'; base-uri 'none'"});
  res.end(html);
});
server.listen(Number(process.env.PORT ?? 8197),'127.0.0.1',()=>{
  console.log('http://127.0.0.1:'+server.address().port+'/');
});
