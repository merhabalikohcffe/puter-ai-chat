const http=require('http'),fs=require('fs'),path=require('path');
const port=Number(process.env.PORT||3000);
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.ico':'image/x-icon','.webmanifest':'application/manifest+json'};
const json=(res,status,data)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Access-Control-Allow-Origin':'*'});res.end(JSON.stringify(data));};
async function readBody(req){let raw='';for await(const chunk of req)raw+=chunk;if(raw.length>20_000_000)throw new Error('İstek çok büyük.');try{return JSON.parse(raw||'{}')}catch{throw new Error('Geçersiz JSON.')}}
async function gemini(body){
 const key=process.env.GEMINI_API_KEY;if(!key)throw new Error('Render ortamında GEMINI_API_KEY tanımlı değil.');
 const contents=Array.isArray(body.contents)?body.contents:[];if(!contents.length)throw new Error('Mesaj boş olamaz.');
 const model=process.env.GEMINI_MODEL||'gemini-3.8-flash';
 const generationConfig={maxOutputTokens:8192};if(body.json)generationConfig.responseMimeType='application/json';
 const payload={contents,generationConfig};if(body.system)payload.systemInstruction={parts:[{text:String(body.system).slice(0,16000)}]};
 const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},body:JSON.stringify(payload)});
 const data=await r.json().catch(()=>({}));if(!r.ok)throw new Error(data?.error?.message||`Gemini API hatası (${r.status}).`);
 const text=(data?.candidates?.[0]?.content?.parts||[]).map(x=>x.text||'').join('').trim();if(!text)throw new Error('Gemini boş yanıt verdi.');return{text};
}
const server=http.createServer(async(req,res)=>{
 res.setHeader('Access-Control-Allow-Origin','*');if(req.method==='OPTIONS'){res.writeHead(204,{'Access-Control-Allow-Headers':'Content-Type'});return res.end();}
 if(req.method==='GET'&&req.url==='/api/ai/status')return json(res,200,{available:Boolean(process.env.GEMINI_API_KEY),model:process.env.GEMINI_MODEL||'gemini-3.8-flash'});
 if(req.method==='POST'&&req.url==='/api/gemini'){try{return json(res,200,await gemini(await readBody(req)))}catch(e){return json(res,500,{error:String(e.message||'Gemini yanıt vermedi.')})}}
 const requested=req.url.split('?')[0];const relative=requested==='/'?'/index.html':requested;const file=path.join(__dirname,relative);if(!file.startsWith(__dirname)||relative.includes('..'))return res.writeHead(403).end('Forbidden');
 fs.readFile(file,(err,data)=>{if(err)return res.writeHead(404).end('Not found');res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});res.end(data)});
});
server.listen(port,'0.0.0.0',()=>console.log(`Puter AI Chat listening on ${port}`));
