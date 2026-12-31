const el=id=>document.getElementById(id)
const statusText=text=>el('status').textContent=text
const models={
  openai:['gpt-6-luna','gpt-6.2-sol'],
  gemini:['gemini-3.8-flash','gemini-3.5-flash-lite'],
  claude:['claude-haiku-5-5','claude-sonnet-5-6'],
  openrouter:['google/gemini-4-neon','openai/gpt-6.2-sol','anthropic/claude-sonnet-5.6']
}
const provider=el('provider'),preset=el('preset')
const choices={}
const keys=new Set()
let active
function show(){
  const id=provider.value
  const selection=choices[id] || models[id][0]
  preset.replaceChildren(...models[id].map(m=>new Option(m,m)),new Option('Custom model ID…',''))
  preset.value=models[id].includes(selection)?selection:''
  el('model').value=preset.value?'':selection
  el('model').hidden=!!preset.value
  el('key').value=''
  el('key').placeholder=keys.has(id)?'Leave blank to keep the current session key':'Enter your provider’s API key'
  statusText(active?'Active: '+active+'. Save to apply changes.':'AI is off. Local checks are still active.')
}
preset.onchange=()=>el('model').hidden=!!preset.value
provider.onchange=show
async function init(){
  const {config,savedModels}=await chrome.storage.local.get(['config','savedModels'])
  Object.assign(choices,savedModels)
  if(config){
    el('sites').value=config.sites.join('\n')
    provider.value=config.provider || 'openai'
    choices[provider.value]=config.model
  }
  for(const slot of await chrome.storage.session.getKeys()){
    if(slot.startsWith('key_')) keys.add(slot.slice(4))
  }
  if(keys.has(provider.value)) active=provider.value
  show()
}
el('fix').onclick=async()=>{
  const id=provider.value
  const key=el('key').value.trim()
  const model=preset.value || el('model').value.trim()
  if(!key && !keys.has(id) || /\s/.test(key)) return statusText('Enter a valid API key for this provider.')
  if(!/^[\w-][\w.:-]*(\/[\w.:-]+)*$/.test(model) || (id==='gemini' && /[:/]/.test(model))) return statusText('Check the model ID.')
  let sites
  try{
    sites=el('sites').value.trim().split(/\s+/).map(s=>{
      const u=new URL(s)
      if(u.protocol!=='https:' || u.username || u.password || u.pathname!=='/' || u.search || u.hash || u.hostname.includes('*')) throw Error()
      return u.origin
    })
  }catch{return statusText('Enter the HTTPS address of your writing site without paths or wildcards.')}
  choices[id]=model
  await chrome.storage.local.set({config:{provider:id,sites,model},savedModels:choices})
  if(key) await chrome.storage.session.set({['key_'+id]:key})
  keys.add(id)
  active=id
  show()
  statusText('Active: '+id+' · '+model+'. The first request will validate your key.')
}
el('off').onclick=async()=>{
  await chrome.storage.session.clear()
  keys.clear()
  active=null
  show()
}
init()
