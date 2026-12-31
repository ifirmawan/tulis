(() => {
  const host=document.createElement('div')
  host.style.cssText='all:initial!important;position:fixed!important;inset:0!important;z-index:2147483647!important;pointer-events:none!important'
  const root=host.attachShadow({mode:'closed'})
  root.innerHTML=`<style>
    #mirror{position:absolute;visibility:hidden;box-sizing:border-box;overflow:hidden}
    .line{position:absolute;border-bottom:2px solid #eb3959;border-radius:1px}
    article{position:absolute;box-sizing:border-box;width:min(300px,96vw);padding:15px;background:white;color:#153e36;
      font:14px/1.45 system-ui;border:1px solid #d6e3df;border-radius:14px;box-shadow:0 6px 32px #1235;pointer-events:auto}
    small{font-weight:700;letter-spacing:1px;color:#247564}p{margin:9px 0;overflow-wrap:anywhere}
    s{color:#ba2446}strong{color:#087058}button{cursor:pointer;font:600 13px system-ui;border:none;
      padding:8px 13px;background:#106752;color:white;border-radius:8px}button+button{background:white;color:#325650}
  </style><div id="mirror"></div><div id="marks"></div>
  <article lang="en" hidden><small>TULIS · CORRECTION</small><p><s></s> → <strong></strong></p><p id="tip" lang="id"></p>
  <button>Apply</button> <button>Ignore</button></article>`
  const get=selector=>root.querySelector(selector)
  const mirror=get('#mirror'), marks=get('#marks'), card=get('article')
  let field, snapshot, hits=[], chosen, timer, composing=false
  const ignored=new Set()
  const observer=new ResizeObserver(()=>schedule(0))
  function allowed(el){
    return el instanceof HTMLElement && (el.isContentEditable || el.matches('textarea,input[type=text],input:not([type]),input[type=search]')) &&
      !el.readOnly && !el.disabled && !el.closest('[autocomplete*="password" i],[autocomplete*="cc-" i],[autocomplete*="one-time-code" i],[aria-secret=true]') &&
      !/password|passcode|secret|token|cvv|otp/i.test(el.id+' '+el.getAttribute('name')) && getComputedStyle(el).webkitTextSecurity==='none'
  }
  function clear(){
    clearTimeout(timer)
    hits=[]
    marks.replaceChildren()
    card.hidden=true
    chosen=null
    mirror.replaceChildren()
  }
  let revision=0, aiTimer, edits=[], reviewed, noticeTimer
  const notice=document.createElement('div')
  notice.style.cssText='position:absolute;bottom:16px;right:16px;background:#263734;color:white;padding:8px 12px;border-radius:8px;font:13px system-ui'
  notice.hidden=true
  root.append(notice)
  function resetAI(){
    revision++
    clearTimeout(aiTimer)
    edits=[]
    reviewed=undefined
    notice.hidden=true
  }
  function queueAI(){
    resetAI()
    const version=revision
    aiTimer=setTimeout(async()=>{
      if(!field || !field.isConnected || !allowed(field) || composing || !document.hasFocus() ||
        field.type==='search' || field.closest('form')?.querySelector('input[type=password]') ||
        field.querySelector('[contenteditable=false],input,textarea') || field.matches('[autocomplete*="email"],[autocomplete*="username"]')) return
      const text=value()
      if(text.length>4000 || text.trim().length<6 || !/[a-z]{2}/i.test(text) ||
        /sk-[a-z0-9_-]{12,}|\b(?:\d[ -]?){13,19}\b|-----BEGIN .*PRIVATE KEY/i.test(text)) return
      try{
        const response=await chrome.runtime.sendMessage({type:'tulis-check',text})
        if(version!==revision || !field?.isConnected || value()!==text || !allowed(field)) return
        if(response?.error){
          notice.textContent='Tulis · '+response.error
          notice.hidden=false
          clearTimeout(noticeTimer)
          noticeTimer=setTimeout(()=>notice.hidden=true,4500)
          return
        }
        if(!Array.isArray(response?.edits)) return
        reviewed=text
        for(const {original,fix,tip} of response.edits){
          if(![original,fix,tip].every(s=>typeof s==='string' && s.trim() && s.length<=400) || original===fix) continue
          const start=text.indexOf(original),end=start+original.length
          if(start<0 || start!==text.lastIndexOf(original) || edits.some(e=>e.start<end && start<e.end)) continue
          edits.push({original,fix,tip,start,end,ai:true})
        }
        if(card.hidden) schedule(0)
      }catch{/* The extension may have been reloaded. */}
    },1500)
  }
  function focus(el){
    if(el===host) return
    resetAI()
    observer.disconnect()
    clear()
    ignored.clear()
    composing=false
    field=allowed(el)?el:null
    if(!field){host.remove();return}
    if(!host.isConnected) document.documentElement.append(host)
    observer.observe(field)
    schedule(0)
  }
  function schedule(delay=220){
    clear()
    if(field && !composing) timer=setTimeout(draw,delay)
  }
  // Mirror native controls without changing their contents or selection.
  function measure(box){
    const style=getComputedStyle(field)
    for(const prop of ['font','fontKerning','fontFeatureSettings','letterSpacing','wordSpacing','textTransform','textIndent','textAlign','direction','tabSize','padding','lineHeight','whiteSpace','overflowWrap','wordBreak']){
      mirror.style[prop]=style[prop]
    }
    Object.assign(mirror.style,{left:box.left+field.clientLeft+'px',top:box.top+field.clientTop+'px',
      width:field.clientWidth+'px',height:field.clientHeight+'px'})
    if(field.tagName==='INPUT'){
      mirror.style.whiteSpace='pre'
      mirror.style.lineHeight=field.clientHeight-parseFloat(style.paddingTop)-parseFloat(style.paddingBottom)+'px'
    }
    mirror.textContent=field.value+'\u200b'
    mirror.scrollTop=field.scrollTop
    mirror.scrollLeft=field.scrollLeft
    return mirror.firstChild
  }
  const value=()=>field.isContentEditable?field.textContent:field.value
  function draw(){
    if(!allowed(field) || !field.isConnected || !value() || value().length>20000) return
    snapshot=value()
    const box=field.getBoundingClientRect()
    function scan(node,offset){
      const ai=reviewed===snapshot ? edits.filter(e=>e.start>=offset && e.end<=offset+node.length)
        .map(e=>({...e,start:e.start-offset,end:e.end-offset})) : []
      const local=suggestions(node.data).filter(s=>!ai.some(e=>e.start<s.end && s.start<e.end))
      for(const item of [...ai,...local]){
        const key=(offset+item.start)+':'+item.original
        if(ignored.has(key)) continue
        const range=new Range()
        range.setStart(node,item.start)
        range.setEnd(node,item.end)
        for(const rect of range.getClientRects()){
          const left=Math.max(rect.left,box.left,0),right=Math.min(rect.right,box.right,innerWidth)
          const bottom=Math.min(rect.bottom,box.bottom-2)
          if(right<=left || rect.top>=box.bottom || bottom<=box.top || bottom<0 || bottom>innerHeight) continue
          const line=document.createElement('div')
          line.className='line'
          if(item.ai) line.style.borderColor='#8553df'
          Object.assign(line.style,{left:left+'px',top:bottom+'px',width:right-left+'px'})
          marks.append(line)
          hits.push({item,range,key,left,right,top:rect.top,bottom})
        }
      }
    }
    if(field.isContentEditable){
      const walker=document.createTreeWalker(field,NodeFilter.SHOW_TEXT)
      let node,offset=0
      while((node=walker.nextNode())){
        if(node.parentElement.isContentEditable) scan(node,offset)
        offset+=node.length
      }
    } else scan(measure(box),0)
  }
  document.addEventListener('click',e=>{
    if(e.target===host) return
    card.hidden=true
    if(!field || !field.contains(e.target) || value()!==snapshot) return
    chosen=hits.find(h=>e.clientX>=h.left && e.clientX<=h.right && e.clientY>=h.top && e.clientY<=h.bottom+4)
    if(!chosen) return
    const {item,left,top,bottom}=chosen
    get('small').textContent=item.ai?'TULIS · AI':'TULIS · CORRECTION'
    get('s').textContent=item.original
    get('strong').textContent=item.fix
    get('#tip').textContent=item.tip
    card.hidden=false
    card.style.left=Math.max(4,Math.min(left,innerWidth-card.offsetWidth-6))+'px'
    card.style.top=Math.max(4,bottom+card.offsetHeight+10<innerHeight?bottom+8:top-card.offsetHeight-8)+'px'
  },true)
  card.onmousedown=e=>e.preventDefault()
  get('button+button').onclick=()=>{ignored.add(chosen.key);schedule(0)}
  get('button').onclick=()=>{
    if(!chosen || !allowed(field) || value()!==snapshot) return schedule(0)
    const {item,range}=chosen
    if(field.isContentEditable){
      if(!field.contains(range.startContainer) || range.toString()!==item.original) return schedule(0)
      getSelection().removeAllRanges()
      getSelection().addRange(range)
    } else field.setSelectionRange(item.start,item.end)
    document.execCommand('insertText',false,item.fix)
    schedule(0)
  }
  document.addEventListener('focusin',e=>focus(e.target),true)
  document.addEventListener('focusout',e=>{if(e.target===field && e.relatedTarget!==host) focus(null)},true)
  document.addEventListener('input',e=>{if(e.target===field){ignored.clear();schedule();if(e.isTrusted) queueAI()}},true)
  document.addEventListener('compositionstart',()=>{composing=true;resetAI();clear()},true)
  document.addEventListener('compositionend',()=>{composing=false;schedule()},true)
  document.addEventListener('keydown',e=>{if(e.key==='Escape') card.hidden=true},true)
  window.addEventListener('scroll',()=>{if(field) schedule(40)},true)
  window.addEventListener('resize',()=>schedule(40))
  focus(document.activeElement)
})()
