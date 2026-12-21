(()=>{
const dataRoot=new URL(".",document.currentScript.src)
function mount(){
const panel=document.querySelector('#diary'),form=panel?.querySelector('form')
if(!form)return
const signal=window.journalSignal
const notes=panel.querySelector('#notes'),lockButton=panel.querySelector('#lock'),msg=panel.querySelector('span')
let generation=0, idleTimer
function refreshTimer(){
 if(form.hidden){
  clearTimeout(idleTimer)
  idleTimer=setTimeout(reset,5*60*1000)
 }
}
for(const event of ['pointerdown','keydown','scroll'])addEventListener(event,refreshTimer,{passive:true,signal})
document.addEventListener('visibilitychange',()=>{if(document.hidden)reset()},{signal})
const urls=[]
function reset(){
 clearTimeout(idleTimer)
 generation++
 notes.replaceChildren()
 for(const url of urls.splice(0))URL.revokeObjectURL(url)
 form.hidden=false;lockButton.hidden=true;form.reset();msg.textContent=''
}
lockButton.onclick=reset
addEventListener('pagehide',reset,{signal})
signal.addEventListener('abort',reset,{once:true})
async function load(name){
 const response=await fetch(new URL(name,dataRoot),{signal,cache:'no-store',redirect:'error',credentials:'omit',mode:'same-origin'})
 if(!response.ok)throw Error()
 return new Uint8Array(await response.arrayBuffer())
}
form.onsubmit=async e=>{
 e.preventDefault()
 const ticket=++generation
 const input=form.querySelector('input'),raw=new TextEncoder().encode(input.value)
 input.value=''
 form.querySelector('button').disabled=true
 try{
 const data=await load('notes.bin')
 const base=await crypto.subtle.importKey('raw',raw,'PBKDF2',false,['deriveKey'])
 const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:data.slice(0,16),iterations:600000,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['decrypt'])
 const open=b=>crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},key,b.slice(12))
 const entries=JSON.parse(new TextDecoder().decode(await open(data.slice(16))))
 if(ticket!==generation)return
 form.hidden=true;refreshTimer();lockButton.hidden=false;msg.textContent=''
 for(const entry of entries){
 let note=entry
 if(typeof entry==='string'){
   if(!/^[a-f0-9]{32}\.bin$/.test(entry))throw Error()
   note=JSON.parse(new TextDecoder().decode(await open(await load(entry))))
   if(ticket!==generation)return
 }
 const {date,title,parts}=note
 for(const [tag,value] of [['small',date],['h2',title],...parts.map(p=>[typeof p==='string'?'p':'img',p])]){
 const el=document.createElement(tag)
 if(tag==='img'){
 if(!/^[a-f0-9]{32}\.bin$/.test(value.id))throw Error()
 const bytes=await open(await load(value.id))
 if(ticket!==generation)return
 el.src=URL.createObjectURL(new Blob([bytes],{type:'image/webp'}))
 urls.push(el.src);el.alt='日记照片'
 }else el.textContent=value
 notes.append(el)
 }}
 }catch{if(ticket===generation){reset();msg.textContent='未能解锁，请检查口令或密文文件。'}}
 finally{raw.fill(0);form.querySelector('button').disabled=false}
}
}
mount()
window.addEventListener('journal:ready',mount)
})()
