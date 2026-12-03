import {icon,menuGroups,esc} from './ui.js';
import {dashboard} from './dashboard.js';
const root=document.querySelector('#content'), menu=document.querySelector('#menu');
const summary=await fetch('data/summary.json').then(r=>r.json());
const routes=menuGroups.flatMap(([,entries])=>entries);
menu.innerHTML=menuGroups.map(([group,entries])=>'<section><h2>'+group+'</h2>'+entries.map(([id,title,symbol])=>'<a href="#'+id+'">'+icon(symbol)+title+'</a>').join('')+'</section>').join('');
document.querySelector('[data-icon]').innerHTML=icon('search');
document.querySelector('#hamb').onclick=()=>document.body.classList.toggle('menu-open');
const modules=[
[['papers'],()=>import('./papers.js'),'renderPapers'],
[['join'],()=>import('./join.js'),'renderJoin'],
[['outline','theory','library','quiz'],()=>import('./curriculum.js'),'renderCurriculum'],
[['schema','simulation','lab','exercises'],()=>import('./lab.js'),'renderLab'],
[['reference','tsql'],()=>import('./reference.js'),'renderReference'],
[['normal','algebra'],()=>import('./tools.js'),'renderTool']];
async function render(){
 const hash=location.hash.slice(1)||'home', id=hash.split('/')[0];
 const current=routes.find(r=>r[0]===id);
 document.querySelector('#crumb').textContent=current?.[1]||'Trang học tập';
 document.title=(current?.[1]||'Trang học tập')+' · Database Study Hub';
 menu.querySelectorAll('a').forEach(a=>{if(a.hash==='#'+id)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 document.body.classList.remove('menu-open');
 const view=document.createElement('div');root.replaceChildren(view);
 if(id==='home')dashboard(view,summary);
 else {
 const module=modules.find(([ids])=>ids.includes(id));
 try{if(!module)throw Error('Đường dẫn không tồn tại.');await (await module[1]())[module[2]](hash,view)}
 catch(e){view.innerHTML='<h1>Chưa mở được nội dung</h1><p>'+esc(e.message)+'</p><a href="#home">Về tổng quan</a>';console.error(e)}
 }
 window.scrollTo(0,0);
}
addEventListener('hashchange',render);render();
const finder=document.querySelector('#finder'), query=document.querySelector('#query'), hits=document.querySelector('#hits');
const fold=s=>String(s??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');
let index=routes.map(([route,title])=>({title,route,detail:'Điều hướng'}));
for(const topic of summary.topics)for(const section of topic.sections)index.push({route:'outline/'+section.id,title:section.title,detail:'Đề cương · Mục '+section.id});
function find(){
 const q=fold(query.value.trim()),words=q.split(/\s+/).filter(Boolean);
 const matches=q?index.filter(item=>words.every(w=>item.search.includes(w))).sort((a,b)=>Number(fold(b.title).includes(q))-Number(fold(a.title).includes(q))):index.slice(0,8);
 hits.innerHTML=matches.slice(0,45).map(item=>'<a href="#'+esc(item.route.replace(/^#/,''))+'">'+esc(item.title)+'<small>'+esc(item.detail)+'</small></a>').join('')||'<p>Chưa tìm thấy nội dung phù hợp.</p>';
}
function tokenize(items){for(const item of items)item.search=fold([item.title,item.detail,item.text].join(' '))}
tokenize(index);
let indexed;
async function addSources(){
 const [pages,commands,exercises]=await Promise.all(['pages','reference-index','sql-exercises'].map(name=>fetch('data/'+name+'.json').then(r=>r.ok?r.json():[]).catch(()=>[])));
 const additions=[...commands,...exercises.map(q=>({title:q.title,route:"lab/"+q.id,detail:q.level+" · "+q.prompt})),...pages.map(p=>({title:p.title||'Trang '+p.page,detail:(summary.documents.find(d=>d.id===p.doc)?.title||p.doc)+' · tr. '+p.page,route:'library/'+p.doc+'/'+p.page,text:p.text}))];
 tokenize(additions);index.push(...additions);if(finder.open)find();
}
function openSearch(){if(!finder.open)finder.showModal();query.focus();find();indexed??=addSources()}
document.querySelector('#search').onclick=openSearch;
query.oninput=find;
hits.onclick=e=>{if(e.target.closest('a'))finder.close()};
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openSearch()}});
document.querySelector('.skip').onclick=e=>{e.preventDefault();root.focus()};



