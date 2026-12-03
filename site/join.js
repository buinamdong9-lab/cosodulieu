import {esc,readIds} from './ui.js';
import {dataFile,run,complete,grid} from './lab/client.js';

const kinds=['INNER','LEFT','RIGHT','FULL OUTER','CROSS'];
const options=values=>values.map(v=>'<option>'+esc(v)+'</option>').join('');
const quote=id=>'['+id.replaceAll(']',']]')+']';
const scopes={
 'salary-sample':"Luong >= 9000000 AND MaPB NOT IN ('PB03','PB04')",
 'except-pb04':"MaPB <> 'PB04'",
 'except-pb03':"MaPB <> 'PB03'"
};
function inputSql(table,scope){
 return scope?'(SELECT * FROM '+quote(table.name)+' WHERE '+scopes[scope]+')':quote(table.name);
}
function buildSql(tables,keys,kind,filters){
 const [left,right]=tables;
 const fields=tables.flatMap((t,i)=>{
   const alias=i?'R':'L',label=t.name==='NhanVien'?'HoTen':'TenPB';
   return [t.pk[0],label].map(col=>alias+'.'+quote(col)+' AS '+quote(alias+'_'+col));
 });
 return 'SELECT '+fields.join(', ')+'\nFROM '+inputSql(left,filters[0])+' AS L\n'+kind+' JOIN '+inputSql(right,filters[1])+' AS R'+
 (kind==='CROSS'?'':'\n  ON L.'+quote(keys[0])+' = R.'+quote(keys[1]))+';';
}
const equalRows=(a,b)=>JSON.stringify(a.map(JSON.stringify).sort())===JSON.stringify(b.map(JSON.stringify).sort());
export async function renderJoin(route,root){
 const [db,lessons]=await Promise.all([dataFile('lab-databases'),dataFile('join-labs')]);
 const all=db.demo.tables,names=all.map(t=>t.name),lesson=lessons.find(x=>x.id===route.split('/')[1]);
 const filters=lesson?.scope||[], tables=(lesson?.sides||names).map(name=>all.find(t=>t.name===name));
 let keys=tables.map(t=>t.pk[0]),kind='INNER',version=0,inputRows=[];
 root.innerHTML='<h1>Lab nối bảng</h1><p>Chọn hai bảng, ghép các cột rồi kiểm tra những dòng thực sự khớp nhau. Lab chạy SQL.js trên bản sao dữ liệu ban đầu.</p><label>Bài thực hành <select id="scenario"><option value="">Tự khám phá</option>'+lessons.map(x=>'<option value="'+x.id+'">'+(readIds('study.exercises').includes('join-'+x.id)?'✓ ':'')+esc(x.title)+'</option>').join('')+'</select></label><section class="panel cur-topic join-panel"><h2>'+esc(lesson?.title||'Tự khám phá phép nối')+'</h2><p>'+esc(lesson?.prompt||'Thử nối theo mã phòng, theo mã trưởng phòng hoặc tự nối NhanVien với chính nó. Chọn một dòng kết quả để truy ngược về hai bảng nguồn.')+'</p>'+(lesson?'<details><summary>Gợi ý</summary><p>'+esc(lesson.hint)+'</p></details>':'')+'<div class="join-inputs">'+['L','R'].map((a,i)=>'<section><h3>Bảng '+(i?'phải':'trái')+' · '+a+'</h3><label>Bảng <select class="jt">'+options(names)+'</select></label> <label>Cột nối <select class="jk"></select></label><div class="jr"></div></section>').join('')+'</div><label>Kiểu nối <select id="join-type">'+options(kinds)+'</select></label><pre id="join-sql"></pre><form><label>Dự đoán số dòng <input type="number" min="0" step="1" placeholder="0" '+(lesson?'required':'')+'></label> <button class="cur-primary">Chạy và đối chiếu</button></form><div id="outcome" aria-live="polite"></div></section><p>Nguồn dữ liệu: <a href="#library/sql/79">Bài giảng SQL, tr. 79</a>, <a href="#library/sql/84">84</a>, <a href="#library/sql/86">86–87</a>. Bộ thực hành gồm 9 nhân viên và 4 phòng. <a href="#schema/demo">Xem sơ đồ khóa</a>.</p>';
 const find=s=>root.querySelector(s), list=s=>[...root.querySelectorAll(s)];
 const form=find('form'),prediction=form.querySelector('input'),out=find('#outcome'),button=form.querySelector('button');
 find('#scenario').value=lesson?.id||'';find('#scenario').onchange=e=>location.hash='join/'+e.target.value;
 function paintRows(pair=[]){list('.jr').forEach((host,i)=>{
   const t=tables[i],pk=t.pk[0],label=t.name==='NhanVien'?'HoTen':'TenPB',cols=[...new Set([pk,label,keys[i]])],rows=inputRows[i]||[];
   host.innerHTML=(filters[i]?'<small>Bộ lọc: '+esc(scopes[filters[i]])+'</small>':'')+grid(cols,rows.map(r=>cols.map(c=>r[t.cols.indexOf(c)])),kind==='CROSS'?[]:[keys[i]]);
   if(pair.length){const pos=rows.findIndex(r=>r[t.cols.indexOf(pk)]===pair[i*2]);if(pos>=0)host.querySelectorAll('tbody tr')[pos].classList.add('joined-row');else host.insertAdjacentHTML('beforeend','<small>Không có dòng tương ứng ở phía này.</small>')}
 })}
 function lockControls(busy){
   list('.jt').forEach(s=>s.disabled=busy||!!lesson);
   list('.jk').forEach(s=>s.disabled=busy||kind==='CROSS');
   find('#join-type').disabled=busy;
   button.disabled=busy;
 }
 async function refresh(){
   const rev=++version;button.disabled=true;out.replaceChildren();prediction.value='';
   list('.jt').forEach((s,i)=>{s.value=tables[i].name;s.disabled=!!lesson});
   list('.jk').forEach((s,i)=>{s.innerHTML=options(tables[i].cols);s.value=keys[i];s.disabled=kind==='CROSS'});
   lockControls(true);find('#join-sql').textContent=buildSql(tables,keys,kind,filters);
   try{
     const rows=[];
     for(const [i,t] of tables.entries()){if(rev!==version)return;rows.push(filters[i]?(await run('expected','demo','SELECT * FROM '+inputSql(t,filters[i])+' AS src;')).values:t.rows)}
     if(rev===version){inputRows=rows;paintRows();lockControls(false)}
   }catch(e){if(rev===version){out.textContent=e.message;lockControls(false)}}
 }
 list('.jt').forEach((s,i)=>s.onchange=()=>{tables[i]=all.find(t=>t.name===s.value);keys[i]=tables[i].pk[0];refresh()});
 list('.jk').forEach((s,i)=>s.onchange=()=>{keys[i]=s.value;refresh()});
 find('#join-type').onchange=e=>{kind=e.target.value;refresh()};
 form.onsubmit=async e=>{
   e.preventDefault();const rev=version;lockControls(true);out.textContent='Đang chạy phép nối…';
   try{
     const result=await run('expected','demo',find('#join-sql').textContent);
     const count=result.values.length,guess=prediction.value,hit=guess!==''&&Number(guess)===count;
     let feedback='';
     if(lesson){const expected=await run('expected','demo',buildSql(tables,lesson.keys||keys,lesson.kind,filters));
       const matched=kind===lesson.kind&&equalRows(result.values,expected.values);
       if(matched&&hit){complete('join-'+lesson.id);feedback='Đã hoàn thành. '+lesson.why;const option=find('#scenario').selectedOptions[0];option.textContent='✓ '+lesson.title}
       else feedback=matched?'Đã ghép đúng các dòng. Hãy đếm lại cả các dòng được giữ khi thiếu đối tác.':'Xem lại kiểu nối hoặc cặp cột. Hãy đối chiếu mã của từng cặp với yêu cầu bài.'}
     if(version!==rev)return;
     out.innerHTML='<h3>Kết quả · '+count+' dòng</h3><p>'+esc((guess===''?'':('Dự đoán '+guess+' dòng · '+(hit?'đúng. ':'chưa đúng. ')))+feedback)+'</p>'+grid(result.columns,result.values)+(count?'<label>Truy ngược dòng kết quả <select id="trace"><option value="">Chọn một dòng</option>'+result.values.map((r,i)=>'<option value="'+i+'">'+(i+1)+'. '+esc(r[0]??'NULL')+' ↔ '+esc(r[2]??'NULL')+'</option>').join('')+'</select></label>':'');paintRows();
     if(count)find('#trace').onchange=e=>{out.querySelectorAll('tbody tr').forEach((row,i)=>row.classList.toggle('joined-row',e.target.value!==''&&i===Number(e.target.value)));paintRows(e.target.value===''?[]:result.values[Number(e.target.value)])}
   }catch(err){if(version===rev)out.textContent=err.message}finally{if(version===rev)lockControls(false)}
 };
 await refresh();
}

