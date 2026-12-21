import http from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const root = fileURLToPath(new URL('./public', import.meta.url));
const port = Number(process.env.PORT || 4173);
const types = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.webp':'image/webp','.gif':'image/gif','.woff2':'font/woff2','.woff':'font/woff','.ttf':'font/ttf','.mp4':'video/mp4','.pdf':'application/pdf','.ico':'image/x-icon'};
const server = http.createServer(async(req,res)=>{
 try {
  const url = new URL(req.url,'http://localhost');
  let requested = decodeURIComponent(url.pathname);
  if(requested.includes('\0')) {res.writeHead(400);res.end();return;}
  let file=path.resolve(root,'.'+requested);
  if(file !== root && !file.startsWith(root+path.sep)) {res.writeHead(403);res.end();return;}
  let info;
  try {info=await stat(file);} catch {}
  if (!info?.isFile()) {
   if(path.extname(requested)) {res.writeHead(404);res.end('Not found');return;}
   file=path.join(root,'index.html');info=await stat(file);
  }
  const headers={'Content-Type':types[path.extname(file).toLowerCase()]||'application/octet-stream','Cache-Control':file.includes('/assets/')?'public, max-age=86400':'no-cache','Accept-Ranges':'bytes','X-Content-Type-Options':'nosniff'};
  let start=0,end=info.size-1,status=200;
  if(req.headers.range){
    const m=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
    if(!m){res.writeHead(416,{'Content-Range':`bytes */${info.size}`});res.end();return;}
    if(!m[1]){start=Math.max(0,info.size-Number(m[2]));}else{start=Number(m[1]);if(m[2])end=Math.min(end,Number(m[2]));}
    if(start>end||start>=info.size){res.writeHead(416,{'Content-Range':`bytes */${info.size}`});res.end();return;}
    status=206;headers['Content-Range']=`bytes ${start}-${end}/${info.size}`;
  }
  headers['Content-Length']=Math.max(0,end-start+1);
  res.writeHead(status,headers);
  if(req.method==='HEAD'){res.end();return;}
  createReadStream(file,{start,end}).on('error',()=>res.destroy()).pipe(res);
 }catch{res.writeHead(500);res.end('Server error');}
});
server.listen(port,'127.0.0.1',()=>console.log(`Wiki Trivio: http://localhost:${port}`));
