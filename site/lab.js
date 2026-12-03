import {dataFile,grid,source,run,resetDataset,complete} from './lab/client.js';
import {esc} from './ui.js';
let scripts;
function editorAssets(){return scripts??=(async()=>{for(const file of ['codemirror','sql'])await new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='vendor/lab/'+file+'.js';s.onload=resolve;s.onerror=reject;document.head.append(s)})})()}
const options=items=>items.map(([val,label])=>'<option value="'+esc(val)+'">'+esc(label)+'</option>').join('');
const link=(q)=>'<a class="cur-item" href="#lab/'+q.id+'"><span>'+esc(q.level)+'</span>'+esc(q.title)+'</a>';
export async function renderLab(route,root){
 const [area,id]=route.split('/'),[datasets,bank]=await Promise.all([dataFile('lab-databases'),dataFile('sql-exercises')]);
 if(area==='simulation')return (await import('./simulation.js')).simulate(root,datasets.demo,id);
 if(area==='schema')return schema(root,datasets,id);
 if(area==='exercises'){
 root.innerHTML='<h1>Bài tập truy vấn SQL</h1><p><a href="#join">Mở lab nối bảng tương tác</a> · 15 bài trên cùng bộ nhân viên và phòng ban. Mở bài để xem dữ liệu, viết truy vấn và chấm kết quả.</p><div class="cur-grid">'+['Cơ bản','Nâng cao','Khó'].map(l=>'<section class="panel cur-topic"><h2>'+l+'</h2>'+bank.filter(q=>q.level===l).map(link).join('')+'</section>').join('')+'</div>';return}
 const ex=bank.find(q=>q.id===id),q=ex||bank[0];let dataset='demo',editor;
 root.innerHTML='<h1>SQL Playground</h1><p>SQL.js chạy SQLite trong trình duyệt. Các bài dùng SELECT tương thích. Thủ tục, hàm, cursor và trigger T-SQL cần kiểm chứng bằng SQL Server.</p><section class="panel cur-topic workform"><label>Bài tập <select id="exercise">'+options([['','Thực hành tự do'],...bank.map(q=>[q.id,q.title])])+'</select></label><label>Bộ dữ liệu <select id="dataset">'+options(Object.entries(datasets).filter(([,d])=>!d.readOnly).map(([k,d])=>[k,d.title]))+'</select></label><div id="prompt"></div><div id="tables"></div><label for="editor">Trình soạn thảo SQL</label><textarea id="editor" rows="6"></textarea><div class="cur-actions"><button class="cur-primary" id="run">Thực thi</button>'+(ex?'<button id="grade">Chấm truy vấn</button>':'')+'<button id="reset">Khôi phục dữ liệu mẫu</button></div><div id="out" role="status"></div></section>';
 const $=s=>root.querySelector(s), field=$('#editor'), out=$('#out');
 $('#exercise').value=ex?.id||'';$('#exercise').onchange=e=>location.hash='#lab'+(e.target.value?'/'+e.target.value:'');
 $('#dataset').disabled=!!ex;
 if(ex)$('#prompt').innerHTML='<h2>'+esc(q.title)+'</h2><p>'+esc(q.prompt)+'</p><p>Bảng sử dụng: '+esc(q.tables.join(', '))+' · '+source('sql',q.page)+'</p>'+q.steps.map((s,i)=>'<details><summary>Gợi ý '+(i+1)+'</summary><p>'+esc(s)+'</p></details>').join('')+'<details><summary>Lời giải và kết quả dự kiến</summary><pre>'+esc(q.sql)+'</pre><ol>'+q.steps.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol><p>Lỗi thường gặp: '+esc(q.mistake)+'</p><div id="expected"></div></details>';
 const query=()=>editor?editor.getValue():field.value;
 function refresh(){const d=datasets[dataset];$('#tables').innerHTML='<p>'+esc(d.description)+'</p><a href="#schema/'+dataset+'">Sơ đồ quan hệ</a><div class="tablechips">'+d.tables.map(t=>'<button type="button" data-name="'+esc(t.name)+'">'+esc(t.name)+'</button>').join('')+'</div><div id="preview"></div>';for(const b of root.querySelectorAll('[data-name]'))b.onclick=async()=>{const p=$('#preview');try{const r=await run('run',dataset,'SELECT * FROM '+b.dataset.name);p.innerHTML=grid(r.columns,r.values)}catch(e){p.textContent=e.message}};
 const val=ex?'-- '+q.prompt+'\n':'SELECT *\nFROM '+d.tables[0].name+';';if(editor)editor.setValue(val);else field.value=val;}
 refresh();$('#dataset').onchange=e=>{dataset=e.target.value;out.textContent='';refresh()};
 try{await editorAssets();if(!root.isConnected)return;editor=window.CodeMirror.fromTextArea(field,{mode:'text/x-mssql',lineNumbers:true,viewportMargin:8});editor.setSize('100%',170)}catch{field.hidden=false}
 async function execute(grade){out.textContent='Đang xử lý…';try{const result=await run(grade?'grade':'run',dataset,query(),ex);
 if(grade){if(result.pass){complete(q.id);out.textContent='Đúng trên cả ba bộ dữ liệu kiểm thử.'}else out.innerHTML='<h3>Cần xem lại kết quả</h3><p>Bộ kiểm thử '+(result.variant+1)+'</p><b>Truy vấn của bạn</b>'+grid(result.actual.columns,result.actual.values)+'<b>Kết quả mong đợi</b>'+grid(result.expected.columns,result.expected.values)}
 else out.innerHTML=result.affected!==null?'<p>Đã thay đổi '+result.affected+' dòng.</p>':'<h3>Kết quả · '+result.values.length+' dòng</h3>'+grid(result.columns,result.values)}catch(e){out.textContent=e.message}}
 $('#run').onclick=()=>execute(false);if(ex){$('#grade').onclick=()=>execute(true);const expected=$('#expected');expected.parentElement.ontoggle=async e=>{if(e.target.open&&!expected.hasChildNodes())try{const r=await run('expected','demo',q.sql);expected.innerHTML=grid(r.columns,r.values)}catch(err){expected.textContent=err.message}}}
 $('#reset').onclick=()=>{resetDataset(dataset);$('#preview').replaceChildren();out.textContent='Đã khôi phục dữ liệu ban đầu.'};
}
function schema(root,datasets,id){
 let key=datasets[id]?id:'concept',current;
 root.innerHTML='<h1>Sơ đồ cơ sở dữ liệu</h1><div class="panel cur-topic"><label>Bộ dữ liệu <select>'+options(Object.entries(datasets).map(([k,d])=>[k,d.title]))+'</select></label><p id="note"></p><label>Làm nổi bật bảng trong truy vấn <input id="sql" placeholder="SELECT * FROM NHANVIEN"></label><div class="lab-scroll" id="drawing"></div><div id="detail"></div></div>';
 const select=root.querySelector('select'),input=root.querySelector('input');select.value=key;
 function draw(){const d=datasets[key],t=d.tables.find(t=>t.name===current)||d.tables[0];current=t.name;
 const coords=d.tables.map((_,i)=>[i%2?395:35,35+Math.floor(i/2)*114]),height=Math.ceil(d.tables.length/2)*114+35;
 const edges=d.links.map((l,i)=>{const a=coords[d.tables.findIndex(x=>x.name===l.from)],b=coords[d.tables.findIndex(x=>x.name===l.to)];if(!a||!b)return '';const active=l.from===current||l.to===current;const x=a[0]+90,y=a[1]+32,v=b[0]+90,w=b[1]+32;
 const path=l.from===l.to?'M'+(x-50)+' '+y+' q-95 -65 -6 -52 q75 0 56 52':'M'+x+' '+y+' Q'+((x+v)/2+(i%2?50:-50))+' '+((y+w)/2+(i%2?40:-40))+' '+v+' '+w;
 return '<path d="'+path+'" fill="none" stroke="'+(active?'#168e7a':'#beced1')+'" stroke-width="'+(active?3:1.5)+'"><title>'+esc(l.from+'.'+l.col+' → '+l.to+'.'+l.target)+'</title></path>'}).join('');
 const nodes=d.tables.map((a,i)=>{const [x,y]=coords[i],on=input.value.toUpperCase().split(/[^\p{L}\d_]+/u).includes(a.name.toUpperCase());return '<g role="button" tabindex="0" aria-label="'+esc(a.name)+'" data-table="'+esc(a.name)+'" transform="translate('+x+' '+y+')"><rect width="180" height="63" rx="9" fill="'+(on?'#fff1c7':a.name===current?'#dcf4eb':'#fff')+'" stroke="#4e9288"/><text x="12" y="26" font-weight="bold">'+esc(a.name)+'</text><text x="12" y="48" font-size="12">PK · '+esc(a.pk.join(', '))+'</text></g>'}).join('');
 root.querySelector('#drawing').innerHTML='<svg viewBox="0 0 620 '+height+'" style="min-width:450px;width:100%;max-height:420px">'+edges+nodes+'</svg>';
 root.querySelector('#note').innerHTML=esc(d.description)+' '+source('sql',d.source);
 root.querySelector('#detail').innerHTML='<h2>'+esc(t.name)+'</h2><p>Thuộc tính: '+esc(t.cols.join(', '))+'</p><p>Khóa chính: '+esc(t.pk.join(', '))+'</p><ul>'+d.links.filter(l=>l.from===current||l.to===current).map(l=>'<li>'+esc(l.from+'.'+l.col+' → '+l.to+'.'+l.target)+'</li>').join('')+'</ul>'+(t.ddl?'<pre>'+esc(t.ddl)+'</pre>':'<p>Trang nguồn chưa cung cấp CREATE TABLE cho biến thể này.</p>')+grid(t.cols,t.rows);
 root.querySelectorAll('[data-table]').forEach(n=>{n.onclick=()=>{current=n.dataset.table;draw()};n.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();n.onclick()}}})}
 select.onchange=()=>{key=select.value;current=null;draw()};input.oninput=draw;draw();
}

