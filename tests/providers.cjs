const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const edits=[{original:'We was',fix:'We were',tip:'Gunakan were.'}]
const text=JSON.stringify({edits})
const cases={
  openai:['api.openai.com','Authorization',{output:[{content:[{type:'output_text',text}]}]}],
  gemini:['generativelanguage.googleapis.com','x-goog-api-key',{candidates:[{content:{parts:[{text}]}}]}],
  claude:['api.anthropic.com','x-api-key',{content:[{type:'text',text}]}],
  openrouter:['openrouter.ai','Authorization',{choices:[{message:{content:text}}]}]
}
let calls=0,status=200,provider,enabled=true
const chrome={
  storage:{
    local:{get:async()=>({config:{provider,sites:['https://work.example'],model:provider==='openrouter'?'vendor/model':'model'}})},
    session:{get:async slot=>enabled?{[slot]:slot}:{}},
    onChanged:{addListener(){}}
  },runtime:{onMessage:{addListener(){}}}
}
let captured
async function fetch(url,req){
  calls++
  captured={url,req}
  return {ok:status===200,status,json:async()=>cases[provider][2]}
}
const check=new Function('chrome','fetch',fs.readFileSync(path.join(__dirname,'../worker.js'),'utf8')+';return check')(chrome,fetch)
;(async()=>{
  const sender={tab:{id:1},frameId:0,url:'https://work.example/chat'}
  const run=()=>check('We was here',sender)
  await check('We was here',{...sender,url:'https://work.example.evil.com'})
  await check('We was here',{...sender,frameId:1})
  await check('a'.repeat(4001),sender)
  assert.equal(calls,0)
  for(provider of Object.keys(cases)){
    enabled=false
    const before=calls
    assert.ok((await run()).error)
    assert.equal(calls,before)
    enabled=true
    status=200
    assert.deepEqual((await run()).edits,edits)
    const [host,header]=cases[provider]
    const {url,req}=captured
    assert.equal(new URL(url).hostname,host)
    assert.equal(req.headers[header],(header==='Authorization'?'Bearer ':'')+'key_'+provider)
    assert.ok(!url.includes('key_') && !req.body.includes('key_'))
    assert.ok(req.body.includes('We was here'))
    for(status of [401,429,500]) assert.ok((await run()).error)
    console.log(provider,'OK')
  }
})()
