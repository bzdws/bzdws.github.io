import gallery from './ts/gallery.js'
import PhotoSwipeLightbox from './photoswipe-lightbox.esm.min.js'
const mount=()=>{
 const content=document.querySelector('.article-content')
 if(!content||!content.querySelector('figure,img.gallery-image')||content.dataset.gallery)return
 if(!document.querySelector('link[href$="/photoswipe.css"]')){
  const style=document.createElement('link')
  style.rel='stylesheet'
  style.href=new URL('./photoswipe.css',import.meta.url).href
  document.head.append(style)
 }
 content.dataset.gallery='ready'
 gallery(content)
 const lightbox=new PhotoSwipeLightbox({gallerySelector:'.article-content',childSelector:'figure a.image-link',pswpModule:()=>import('./photoswipe.esm.min.js')})
 lightbox.init()
 window.journalSignal?.addEventListener('abort',()=>lightbox.destroy(),{once:true})
}
mount()
window.addEventListener('journal:ready',mount)
