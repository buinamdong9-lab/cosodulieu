import {pairWithSlides} from './lesson-slides.js';
import {esc, icon, readIds} from './ui.js';
const load = file => fetch('data/'+file+'.json').then(r => {
  if (!r.ok) throw new Error('Không đọc được học liệu '+file);
  return r.json();
});
const cache = new Map();
export const data = name => {
  if (!cache.has(name)) cache.set(name, load(name).catch(e => {cache.delete(name);throw e}));
  return cache.get(name);
};
export function ref(summary, doc, page) {
  const source=summary.documents.find(d=>d.id===doc);
  return '<a href="#library/'+doc+'/'+page+'">'+esc(source.file)+' · tr. '+page+'</a>';
}
const figures = {'1.2':[22], '1.2.1':[67], '1.2.2':[34], '2.1':[69], '2.2':[69], '2.3':[59,61,63], '3.2':[67], '3.3.1':[79], '3.3.2':[75], '6.1':[72], '6.2':[79], '7.1':[8], '7.3':[33], '8.3':[79], '9.2':[13], '10.3':[113], '11.2':[40], '11.3':[50], '13.1':[119]};
const extra = new Set(['1.1','1.1.1','1.1.4','6.3','13.2']);
const resources = {1:'theory',2:'schema',3:'algebra',4:'normal',5:'normal',6:'normal',7:'library/admin/32',8:'library/admin/77',9:'reference',10:'exercises',11:'tsql',12:'tsql',13:'tsql'};
const resourceLabels = {1:'Danh mục lý thuyết',2:'Xem sơ đồ dữ liệu',3:'Thử các phép đại số',4:'Tính bao đóng',5:'Kiểm tra khóa',6:'Kiểm tra phân rã',7:'Đọc hướng dẫn quản trị',8:'Đọc hướng dẫn sao lưu',9:'Tra cứu cú pháp',10:'Viết truy vấn SQL',11:'Luyện T-SQL',12:'Luyện T-SQL',13:'Luyện T-SQL'};
function lessonList(root, summary, learned, theory) {
  root.innerHTML='<header class="pagehead"><h1>'+(theory?'Chuyên đề lý thuyết':'Đề cương ôn tập')+'</h1><p>13 bài · 45 mục theo cấu trúc học phần 03EG. Đề cương quy định thi vấn đáp trên bài tập lớn.</p></header><div class="cur-grid">'+summary.topics.map(t=>'<article class="panel cur-topic"><small>BÀI '+t.id+' · '+t.sections.filter(s=>learned.has(s.id)).length+'/'+t.sections.length+' mục đã học</small><h2>'+esc(t.title)+'</h2>'+t.sections.map(s=>'<a class="cur-item" href="#outline/'+s.id+'"><span>'+s.id+'</span>'+esc(s.title)+(learned.has(s.id)?icon('check'):'')+'</a>').join('')+'</article>').join('')+'</div>';
}
function lesson(root,summary,cards,topic,section,learned){
  const c=cards[section.id], id=section.id;
  const all=summary.topics.flatMap(t=>t.sections), pos=all.findIndex(s=>s.id===id);
  const button=()=>learned.has(id)?'✓ Đã học · Bỏ đánh dấu':'Đánh dấu đã học';
  root.innerHTML='<header class="pagehead"><p><a href="#outline">Đề cương ôn tập</a> / Bài '+topic.id+'</p><h1>'+id+' · '+esc(section.title)+'</h1></header><div class="cur-layout"><article class="panel cur-article"><small>'+ (extra.has(id)?'KIẾN THỨC BỔ SUNG THEO MỤC ĐỀ CƯƠNG':Number(topic.id)>=9?'CẦN THỰC HÀNH':'CẦN HIỂU BẢN CHẤT')+'</small><h2>Ghi nhớ</h2><p class="cur-lead">'+esc(c.short)+'</p><h2>Giải thích</h2><p>'+esc(c.detail)+'</p><h2>Ví dụ</h2>'+( /^(SELECT |CREATE |DECLARE |GRANT |ALTER |UPDATE |IF EXISTS)/.test(c.example)?'<pre><code>'+esc(c.example)+'</code></pre>':'<p>'+esc(c.example)+'</p>')+'<h2>Lỗi thường gặp</h2><p>'+esc(c.mistake)+'</p>'+(figures[id]||[]).map(p=>'<figure><a href="#library/'+section.doc+'/'+p+'"><img loading="lazy" src="figures/'+section.doc+'-'+p+'.jpg" alt="Hình gốc của bài '+esc(section.title)+', trang '+p+'"></a><figcaption>Hình gốc · '+ref(summary,section.doc,p)+'</figcaption></figure>').join('')+'<h2>Nguồn đối chiếu</h2><p>'+ref(summary,'outline',topic.page)+(section.doc==='outline'&&section.page===topic.page?'':'<br>'+ref(summary,section.doc,section.page))+'</p><button class="cur-primary" id="mark">'+button()+'</button></article><aside class="panel cur-topic"><small>BÀI '+topic.id+'</small><h2>'+esc(topic.title)+'</h2>'+topic.sections.map(s=>'<a class="cur-item" '+(s.id===id?'aria-current="page"':'')+' href="#outline/'+s.id+'">'+s.id+' · '+esc(s.title)+'</a>').join('')+'<h3>Thực hành liên quan</h3><a class="cur-item" href="#quiz/topic/'+topic.id+'">Tự kiểm tra bài '+topic.id+'</a><a class="cur-item" href="#'+resources[topic.id]+'">'+resourceLabels[topic.id]+'</a></aside></div><nav class="cur-nav">'+(pos?'<a href="#outline/'+all[pos-1].id+'">‹ Mục trước</a>':'')+(pos+1<all.length?'<a href="#outline/'+all[pos+1].id+'">Mục tiếp theo ›</a>':'')+'</nav>';
  if(root.isConnected)pairWithSlides(root,summary,section);
  const mark=root.querySelector('#mark');
  mark.setAttribute('aria-pressed',learned.has(id));
  mark.onclick=()=>{
    learned=new Set(readIds('dsh.learned'));
    if(learned.has(id)) learned.delete(id); else learned.add(id);
    localStorage.setItem('dsh.learned', JSON.stringify([...learned]));
    mark.textContent=button();mark.setAttribute('aria-pressed',learned.has(id));
  };
}
export async function renderCurriculum(route,root){
  if(!document.querySelector('link[href="curriculum.css"]')){
    const css=document.createElement('link');css.rel='stylesheet';css.href='curriculum.css';document.head.append(css);
  }
  const [area,param,sub]=route.split('/'), summary=await data('summary');
  if(area==='library') return (await import('./library.js')).library(root,summary,param,sub);
  if(area==='quiz') return (await import('./quiz.js')).quiz(root,summary,param,sub);
  const learned=new Set(readIds('dsh.learned'));
  if(!param) return lessonList(root,summary,learned,area==='theory');
  const topic=summary.topics.find(t=>t.id===param||t.sections.some(s=>s.id===param));
  if(!topic) throw Error('Không tìm thấy mục đề cương.');
  lesson(root,summary,await data('cards'),topic,topic.sections.find(s=>s.id===param)||topic.sections[0],learned);
}
