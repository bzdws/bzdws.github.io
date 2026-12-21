// Keep the native player mounted.
(()=>{
 let lifecycle=new AbortController(),pending,pagePath=location.pathname
 window.journalSignal=lifecycle.signal
 history.scrollRestoration='manual'
 const eligible=u=>u.origin===location.origin && u.pathname.endsWith('/')
 const save=()=>history.replaceState({...history.state,y:scrollY},'',location.href)
 const go=async (url,back=false)=>{
  pending?.abort()
  const task=pending=new AbortController()
  try{
   const response=await fetch(url,{signal:task.signal,headers:{Accept:'text/html'}})
   if(!response.ok||!eligible(new URL(response.url)))throw Error()
   const html=await response.text()
   if(task.signal.aborted)return
   const doc=new DOMParser().parseFromString(html,'text/html')
   const next=doc.querySelector('.main-container')
   if(!next||!doc.querySelector('meting-js'))throw Error()
   const scripts=Array.from(next.querySelectorAll('script'))
   scripts.forEach(tag=>tag.remove())
   if(!back){save();history.pushState({y:0},'',url)}
   pagePath=location.pathname
   lifecycle.abort()
   lifecycle=new AbortController()
   window.journalSignal=lifecycle.signal
   document.title=doc.title
   document.body.className=doc.body.className
   for(const selector of ['link[rel=canonical]','meta[name=description]','meta[name=robots]','meta[property^="og:"]','meta[name^="twitter:"]']){
    document.head.querySelectorAll(selector).forEach(t=>t.remove())
    doc.head.querySelectorAll(selector).forEach(t=>document.head.append(t))
   }
   document.querySelector('.main-container').replaceWith(next)
   window.Stack.init()
   document.querySelectorAll('[data-theme-choice]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.themeChoice===document.documentElement.dataset.scheme)))
   for(const old of scripts){
    const node=document.createElement('script')
    if(old.hasAttribute('src')){
     const src=new URL(old.getAttribute('src'),location.href)
     if(src.origin!==location.origin||!['/comments.js','/ts/search.js','/gallery-view.js'].includes(src.pathname))continue
     node.src=src.href
     if(old.type==='module')node.type='module'
    }else continue
    next.append(node)
   }
   window.dispatchEvent(new Event('journal:ready'))
   const anchor=url.hash&&document.getElementById(decodeURIComponent(url.hash.slice(1)))
   if(anchor)anchor.scrollIntoView()
   else scrollTo({top:back?history.state?.y||0:0,behavior:'instant'})
  }catch{
   if(!task.signal.aborted)location.assign(url.href)
  }
 }
 document.addEventListener('click',event=>{
  const a=event.target.closest('a[href]')
  if(!a||event.defaultPrevented||event.button||event.ctrlKey||event.metaKey||event.altKey||event.shiftKey||a.target||a.hasAttribute('download'))return
  const url=new URL(a.href,location.href)
  if(!eligible(url)||url.pathname===location.pathname&&url.search===location.search&&url.hash)return
  event.preventDefault()
  go(url)
 })
 document.addEventListener('submit',event=>{
  const form=event.target
  if(!form.matches('form.search-form'))return
  const url=new URL(form.action)
  if(!eligible(url))return
  event.preventDefault()
  url.search=new URLSearchParams(new FormData(form))
  go(url)
 })
 window.addEventListener('popstate',()=>{
  if(pagePath!==location.pathname)go(new URL(location.href),true)
  else if(location.hash)document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView()
 })
})()
