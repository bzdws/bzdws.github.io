(() => {
 const box=document.querySelector('.discussion')
 if(!box)return
 const repo='bzdws/bzdws.github.io'
 const web='https://github.com/'+repo+'/issues'
 const api='https://api.github.com/repos/'+repo+'/issues'
 const key='[沿途-'+box.dataset.thread+']'
 const link=box.querySelector('.reply'), status=box.querySelector('[role=status]')
 const messages=box.querySelector('.messages'), more=box.querySelector('button')
 const request=async path=>{
  const res=await fetch(api+path,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(10000)})
  if(!res.ok)throw Error()
  const data=await res.json()
  if(!Array.isArray(data))throw Error()
  return data
 }
 function show(item){
  const note=document.createElement('article')
  const name=document.createElement('strong'),time=document.createElement('time'),body=document.createElement('p')
  name.textContent=item.user?.login||'GitHub 用户'
  time.textContent=new Date(item.created_at).toLocaleDateString('zh-CN')
  body.textContent=item.body||''
  note.append(name,time,body)
  messages.append(note)
 }
 let issue=null, page=1, loaded=0
 async function load(){
  more.hidden=true
  status.textContent='正在读取评论…'
  try{
   if(!issue){
    for(let n=1;;n++){
     const list=await request('?state=all&per_page=100&page='+n+'&sort=created&direction=asc')
     issue=list.find(x=>!x.pull_request&&Number.isSafeInteger(x.number)&&x.title.startsWith(key))
     if(issue||list.length<100)break
    }
    if(!issue){
     link.href=web+'/new?'+new URLSearchParams({title:key+' '+box.dataset.post.slice(0,120)})
     status.textContent='还没有评论。登录 GitHub 后保留预填标题，在正文中写下第一条留言。'
     return
    }
    link.href=web+'/'+issue.number
    show(issue)
    if(issue.locked)link.textContent='在 GitHub 查看 ↗'
   }
   if(loaded<issue.comments){
    const items=await request('/'+issue.number+'/comments?per_page=30&page='+page)
    items.forEach(show)
    page++
    loaded+=items.length
    more.hidden=items.length<30||loaded>=issue.comments
   }
   status.textContent=''
   more.textContent='加载更多'
  }catch{
   status.textContent='暂时无法读取评论，可以稍后重试。'
   if(!issue)link.textContent='查看 GitHub Issues ↗'
   more.textContent='重试'
   more.hidden=false
  }finally{
   if(issue&&!issue.locked||link.href.includes('/new?'))link.textContent='去 GitHub 留言 ↗'
  }
 }
 more.onclick=load
 load()
})()
