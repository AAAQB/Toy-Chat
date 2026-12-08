import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { resolve, extname, sep } from 'node:path'
import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'

const root = resolve(process.env.BRIGHTEN_STATIC_DIR || (process.argv.includes('--preview') ? 'preview-dist' : 'dist'))
const key = process.env.DEEPSEEK_API_KEY?.trim()
const port = Number(process.env.PORT || 8787)
const endpoint = process.env.DEEPSEEK_ENDPOINT || 'https://api.deepseek.com/v1/chat/completions'
const model = process.env.DEEPSEEK_MODEL || 'deepseek-flash'
const careers = {programmer:'coding and technology',police:'community safety and helping others',teacher:'learning and creativity',farmer:'food, animals and nature',doctor:'health and caring for others',astronaut:'space and science'}
const languages = {en:'English',zh:'Simplified Chinese',ms:'Malay'}
const limits = new Map()
const mime = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.mind':'application/octet-stream','.json':'application/json'}
const reply = (res, status, error) => {res.writeHead(status, {'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify({error}))}
function rateLimited(ip) {
  const now = Date.now()
  for (const [address, entry] of limits) if (entry.expires < now) limits.delete(address)
  const entry = limits.get(ip) || {count:0,expires:now+60000}
  entry.count++;limits.set(ip,entry);return entry.count>12
}
const server = createServer(async (req,res) => {
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('Referrer-Policy','strict-origin-when-cross-origin')
  try {
    const url = new URL(req.url,'http://localhost')
    if (url.pathname === '/api/chat') {
      if(req.method!=='POST') return reply(res,405,'Method not allowed')
      if (req.headers['sec-fetch-site'] === 'cross-site') return reply(res,403,'Cross-site request rejected')
      if (!key) return reply(res,503,'Live AI not configured')
      if (!req.headers['content-type']?.startsWith('application/json')) return reply(res,415,'Expected JSON')
      if(rateLimited(req.socket.remoteAddress)) return reply(res,429,'Too many requests')
      let body='',size=0
      for await(const chunk of req){size+=chunk.length;if(size>48000)return reply(res,413,'Request too large');body+=chunk.toString()}
      let input;try{input=JSON.parse(body)}catch{return reply(res,400,'Invalid JSON')}
      if(!Object.hasOwn(careers,input?.careerId)||!Array.isArray(input?.messages)||!Object.hasOwn(languages,input?.locale)||input.messages.length<1||input.messages.length>20||input.messages.some(m=>!m||!['user','assistant'].includes(m.role)||typeof m.content!=='string'||m.content.length>3000)||input.messages.at(-1)?.role!=='user')return reply(res,400,'Invalid conversation')
      const system = `You are a friendly ${input.careerId} character in Brighten, an educational app for kids aged 6–12. Teach about ${careers[input.careerId]} in ${languages[input.locale]}. Keep replies fun, factual, age-appropriate and 2–3 sentences. Never ask for or repeat personal information. Do not give dangerous instructions, private contact requests, sexual content, or individual medical advice. For sensitive or unsafe situations, encourage asking a trusted adult. Be encouraging, without claiming to be a real human or a substitute for parents or teachers.`
      const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),45000)
      res.on('close',()=>controller.abort())
      try {
        const upstream=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${key}`},body:JSON.stringify({model,messages:[{role:'system',content:system},...input.messages],max_tokens:400,temperature:0.7,stream:true}),signal:controller.signal})
        if(!upstream.ok||!upstream.body)return reply(res,502,'Live AI unavailable')
        res.writeHead(200,{'Content-Type':'text/event-stream; charset=utf-8','Cache-Control':'no-store','X-Accel-Buffering':'no'})
        await pipeline(Readable.fromWeb(upstream.body),res)
      }catch{if(!res.headersSent)reply(res,502,'Live AI unavailable');else res.destroy()}finally{clearTimeout(timer)}
      return
    }
    if(url.pathname.startsWith('/api/')||decodeURIComponent(url.pathname).split('/').some(part=>part.startsWith('.')))return reply(res,404,'Not found')
    if(req.method!=='GET'&&req.method!=='HEAD')return reply(res,405,'Method not allowed')
    const target=resolve(root,'.'+decodeURIComponent(url.pathname))
    if(target!==root&&!target.startsWith(root+sep))return reply(res,403,'Forbidden')
    let file=target
    try{if(!(await stat(file)).isFile())throw Error()}catch{if(extname(url.pathname))return reply(res,404,'Not found');file=resolve(root,'index.html')}
    const data=await readFile(file);res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream'});res.end(req.method==='HEAD'?undefined:data)
  }catch{if(!res.headersSent)reply(res,404,'Not found');else res.destroy()}
})
server.listen(port,process.env.HOST||'127.0.0.1',()=>console.log(`Brighten listening on port ${port}; live AI ${key?'configured':'disabled'}`))
