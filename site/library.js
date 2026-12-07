import {esc,icon} from './ui.js';
import {canAccessProtected, getProtectedFileUrl, renderGate} from './auth.js';

export async function library(root,summary,id,page){
 if(!canAccessProtected()){
   renderGate(root,{
     title:'Thư viện tài liệu PDF dành cho học viên',
     description:'Đề cương chi tiết và 6 bộ bài giảng gốc (680 trang PDF) được bảo vệ trên lưu trữ riêng tư. Đăng nhập bằng tài khoản học viên để đọc trực tiếp hoặc mở PDF gốc.'
   });
   return;
 }
 const docs=summary.documents,doc=docs.find(d=>d.id===id);
 if(!doc){root.innerHTML='<h1>Thư viện tài liệu</h1><p>Đề cương và sáu bài giảng gốc · 680 trang PDF</p><label>Tìm tài liệu <input type="search"></label><div class="cur-grid" style="margin-top:16px"></div>';
 const input=root.querySelector('input'), list=root.querySelector('.cur-grid');
 const update=()=>{list.innerHTML=docs.filter(d=>(d.title+d.file).toLocaleLowerCase().includes(input.value.toLocaleLowerCase())).map(d=>'<a class="panel cur-topic cur-library" href="#library/'+d.id+'/1">'+icon('file')+'<h2>'+esc(d.title)+'</h2><p>'+d.pages+' trang</p><small class="cur-docname">'+esc(d.file)+'</small></a>').join('')||'Không tìm thấy tài liệu.'};input.oninput=update;update();return}
 const n=Math.max(1,Math.min(doc.pages,parseInt(page)||1)),storagePath='pdf/'+doc.file,pageUrl=i=>'#library/'+id+'/'+i;
 root.innerHTML='<header class="pagehead"><p><a href="#library">Thư viện tài liệu</a></p><h1>'+esc(doc.title)+'</h1></header><form class="panel cur-toolbar">'+(n>1?'<a href="'+pageUrl(n-1)+'">‹ Trang trước</a>':'')+'<label>Trang <input aria-label="Trang PDF" type="number" value="'+n+'" min="1" max="'+doc.pages+'"> / '+doc.pages+'</label><button>Đến trang</button>'+(n<doc.pages?'<a href="'+pageUrl(n+1)+'">Trang sau ›</a>':'')+'<a target="_blank" rel="noopener" id="open-raw-pdf" href="#">Mở PDF gốc</a></form><div class="panel cur-pdfpage"><canvas aria-label="Trang '+n+'"></canvas><p role="status">Đang tải trang…</p></div>';
 root.querySelector('form').onsubmit=e=>{e.preventDefault();location.hash=pageUrl(Number(root.querySelector('input').value))};
 let pdf;
 try{
  const url=await getProtectedFileUrl(storagePath);
  if(!root.isConnected)return;
  const rawLink=root.querySelector('#open-raw-pdf');
  if(rawLink)rawLink.href=url+'#page='+n;
  const lib=await import('./vendor/pdfjs/pdf.min.js');lib.GlobalWorkerOptions.workerSrc=new URL('./vendor/pdfjs/pdf.worker.min.js',import.meta.url).href;
  pdf=await lib.getDocument({url,cMapUrl:'vendor/pdfjs/cmaps/',cMapPacked:true,standardFontDataUrl:'vendor/pdfjs/standard_fonts/',isEvalSupported:false}).promise;
  if(!root.isConnected)return;
  const p=await pdf.getPage(n),canvas=root.querySelector('canvas'),v=p.getViewport({scale:1.65});
  canvas.width=v.width;canvas.height=v.height;
  await p.render({canvasContext:canvas.getContext('2d'),viewport:v}).promise;
  root.querySelector('[role=status]').remove();
 }catch(e){
  const st=root.querySelector('[role=status]');
  if(st)st.textContent='Trình xem gặp lỗi: '+e.message+'. Có thể dùng liên kết Mở PDF gốc.';
 }finally{await pdf?.destroy()}
}
