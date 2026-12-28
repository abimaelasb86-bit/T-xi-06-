const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const dir=process.env.DATA_DIR||__dirname, file=path.join(dir,'reservas.json');
fs.mkdirSync(dir,{recursive:true});
let rows=[];try{rows=JSON.parse(fs.readFileSync(file,'utf8'))}catch(e){if(e.code!=='ENOENT')throw e}
function save(){fs.writeFileSync(file+'.tmp',JSON.stringify(rows));fs.renameSync(file+'.tmp',file)}
const key=process.env.ADMIN_KEY;
function auth(r){return key&&r.headers.authorization==='Bearer '+key}
function reply(s,c,o){s.writeHead(c,{'Content-Type':'application/json','Cache-Control':'no-store'});s.end(JSON.stringify(o))}
http.createServer((r,s)=>{let u=new URL(r.url,'http://localhost');
if(r.method==='GET'&&u.pathname==='/'){s.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});return s.end(fs.readFileSync(path.join(__dirname,'index.html')))}
if(r.method==='GET'&&u.pathname==='/api/slots')return reply(s,200,rows.map(({id,date,route,seat})=>({id,date,route,seat})));
if(r.method==='GET'&&u.pathname==='/api/admin'){if(!auth(r))return reply(s,403,{error:'Acesso negado'});return reply(s,200,rows)}
if(r.method==='POST'&&u.pathname==='/api/book'){let b='';r.on('data',x=>{b+=x;if(b.length>4096)r.destroy()});r.on('end',()=>{try{let v=JSON.parse(b);let {date,route,seat,name,phone}=v;
if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!['Caracaraí → Boa Vista','Boa Vista → Caracaraí'].includes(route)||!Number.isInteger(seat)||seat<1||seat>6||typeof name!=='string'||!name.trim()||name.length>100||typeof phone!=='string'||!/^\d{10,13}$/.test(phone.replace(/\D/g,'')))return reply(s,400,{error:'Dados inválidos'});
if(rows.some(x=>x.date===date&&x.route===route&&x.seat===seat))return reply(s,409,{error:'Vaga já reservada'});
let id=crypto.randomUUID();rows.push({id,date,route,seat,name:name.trim(),phone});save();reply(s,201,{id})}catch(e){reply(s,500,{error:'Não foi possível salvar'})}});return}
if(r.method==='DELETE'&&u.pathname.startsWith('/api/admin/')){if(!auth(r))return reply(s,403,{error:'Acesso negado'});rows=rows.filter(x=>x.id!==u.pathname.split('/').pop());save();return reply(s,200,{ok:true})}
reply(s,404,{error:'Não encontrado'})}).listen(process.env.PORT||3000,'0.0.0.0');
