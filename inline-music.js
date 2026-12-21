(()=>{
 const base=new URL('audio/',document.currentScript.src)
 const mount=async()=>{
 const nodes=document.querySelectorAll('.song')
 if(!nodes.length)return
 const tracks=await (await fetch(new URL('tracks.json',base),{credentials:'omit'})).json()
 for(const el of nodes){
  if(!el.isConnected)continue
  const t=tracks.find(t=>t.id===el.dataset.track)
  if(!t)continue
  const player=new APlayer({container:el,autoplay:false,mutex:true,volume:.45,theme:'#92929b',preload:'metadata',lrcType:t.lrc?1:0,audio:[{url:new URL(t.url,base).href,name:t.name,artist:'沿途',lrc:t.lrc}]})
  window.journalSignal?.addEventListener('abort',()=>player.destroy(),{once:true})
 }
 }
 const run=()=>mount().catch(()=>document.querySelectorAll('.song').forEach(el=>el.textContent='音频暂时无法载入'))
 window.addEventListener('journal:ready',run)
 run()
})()
