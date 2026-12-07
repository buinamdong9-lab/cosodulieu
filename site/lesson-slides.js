import {esc} from './ui.js';
import {canAccessProtected, getProtectedFileUrl, renderGate} from './auth.js';

class LessonSlides extends HTMLElement {
  disconnectedCallback(){
    this.observer?.disconnect();
    this.cancelPages?.();
    this.loading?.destroy().catch(()=>{});
  }

  async open(doc, page){
    this.disconnectedCallback();
    const token=this.token=Symbol();
    const active=()=>this.isConnected && this.token===token;
    if(!canAccessProtected()){
      this.innerHTML='<header><h2>'+esc(doc.id==='outline'?'Đề cương gốc':'Slide bài giảng')+'</h2><p>'+esc(doc.title)+'</p></header><div class="slide-scroll" tabindex="0" role="region" aria-label="Cuộn tài liệu đối chiếu"></div>';
      renderGate(this.querySelector('.slide-scroll'),{
        title:'Slide bài giảng gốc được bảo vệ',
        description:'Bạn vẫn có thể đọc đầy đủ phần ghi nhớ, giải thích và ví dụ bên cạnh. Đăng nhập bằng tài khoản học viên để xem slide PDF đối chiếu.',
        compact:true
      });
      return;
    }
    const storagePath='pdf/'+doc.file;
    this.innerHTML='<header><h2>'+esc(doc.id==='outline'?'Đề cương gốc':'Slide bài giảng')+'</h2><p>'+esc(doc.title)+'</p><form><label>Trang <input type="number" min="1" max="'+doc.pages+'" value="'+page+'" required aria-label="Trang đối chiếu"> / '+doc.pages+'</label><button>Đến trang</button><a target="_blank" rel="noopener">Mở PDF gốc</a></form></header><div class="slide-scroll" tabindex="0" role="region" aria-label="Cuộn tài liệu đối chiếu"></div>';
    const pane=this.querySelector('.slide-scroll'), input=this.querySelector('input'), link=this.querySelector('a');
    let url='';
    this.querySelector('form').onsubmit=e=>{e.preventDefault();this.jump(Number(input.value))};
    this.jump=n=>{page=n;if(url)link.href=url+'#page='+n;input.value=n;const sheet=pane.children[n-1];if(sheet)pane.scrollTop=sheet.offsetTop};
    pane.textContent='Đang mở tài liệu…';
    try{
      url=await getProtectedFileUrl(storagePath);
      if(!active())return;
      link.href=url+'#page='+page;
      const lib=await import('./vendor/pdfjs/pdf.min.js');
      if(!active())return;
      lib.GlobalWorkerOptions.workerSrc=new URL('./vendor/pdfjs/pdf.worker.min.js',import.meta.url).href;
      this.loading=lib.getDocument({url,cMapUrl:'vendor/pdfjs/cmaps/',cMapPacked:true,standardFontDataUrl:'vendor/pdfjs/standard_fonts/',isEvalSupported:false});
      const pdf=await this.loading.promise;
      if(!active())return;
      const first=await pdf.getPage(page);
      if(!active())return;
      const size=first.getViewport({scale:1});
      const jobs=new Map();
      pane.replaceChildren();
      for(let i=1;i<=pdf.numPages;i++){
        const sheet=document.createElement('div');
        sheet.className='slide-sheet';sheet.dataset.page=i;
        sheet.innerHTML='<small>Trang '+i+'</small><div class="slide-paper"></div>';
        sheet.lastChild.style.aspectRatio=size.width+'/'+size.height;
        pane.append(sheet);
      }
      const release=sheet=>{
        jobs.get(sheet)?.task?.cancel();
        jobs.delete(sheet);
        sheet.lastChild.replaceChildren();
      };
      this.cancelPages=()=>{for(const sheet of jobs.keys())release(sheet)};
      const draw=async sheet=>{
        if(jobs.has(sheet))return;
        const job={};jobs.set(sheet,job);
        try{
          const p=await pdf.getPage(Number(sheet.dataset.page));
          if(!active()||jobs.get(sheet)!==job)return;
          const canvas=document.createElement('canvas'), v=p.getViewport({scale:1.8});
          canvas.width=v.width;canvas.height=v.height;canvas.setAttribute('aria-label','Trang '+sheet.dataset.page);
          sheet.lastChild.style.aspectRatio=v.width+'/'+v.height;
          sheet.lastChild.replaceChildren(canvas);
          job.task=p.render({canvasContext:canvas.getContext('2d'),viewport:v});
          await job.task.promise;
        }catch(err){if(active()&&jobs.get(sheet)===job)sheet.lastChild.textContent='Không tải được trang. Hãy mở PDF gốc.'}
      };
      this.observer=new IntersectionObserver(entries=>{
        if(!active())return;
        for(const entry of entries){if(entry.isIntersecting)draw(entry.target);else release(entry.target)}
      },{root:pane,rootMargin:'240px 0px'});
      this.jump(page);
      for(const sheet of pane.children)this.observer.observe(sheet);
      pane.onscroll=()=>{
        let lo=0, hi=pane.children.length-1;
        while(lo<hi){
          const mid=Math.ceil((lo+hi)/2);
          if(pane.children[mid].offsetTop<=pane.scrollTop+2)lo=mid;
          else hi=mid-1;
        }
        if(document.activeElement!==input)input.value=lo+1;
        link.href=url+'#page='+(lo+1);
      };
    }catch(err){if(active())pane.textContent='Không mở được tài liệu. Dùng liên kết Mở PDF gốc ở trên.'}
  }
}
customElements.define('lesson-slides',LessonSlides);

export function pairWithSlides(root,summary,section){
  const layout=root.querySelector('.cur-layout'), article=layout.querySelector('article');
  const aside=layout.querySelector('aside'), contents=document.createElement('details');
  contents.className='lesson-contents';
  contents.innerHTML='<summary>Mục lục bài và thực hành liên quan</summary>';
  contents.append(aside);article.append(contents);
  article.tabIndex=0;article.setAttribute('aria-label','Kiến thức ôn tập');
  const viewer=document.createElement('lesson-slides');
  viewer.className='panel';
  layout.classList.add('lesson-pair');layout.append(viewer);
  let current;
  function show(docId,n){
    const doc=summary.documents.find(item=>item.id===docId);
    if(current===docId)viewer.jump(n);
    else{current=docId;viewer.open(doc,n)}
  }
  show(section.doc,section.page);
  article.addEventListener('click',event=>{
    const a=event.target.closest('a[href^="#library/"]');
    if(!a||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    const [,id,n]=a.hash.split('/');
    event.preventDefault();show(id,Number(n));
    if(matchMedia('(max-width: 760px)').matches)viewer.scrollIntoView({block:'start'});
  });
}
