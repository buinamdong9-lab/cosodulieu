import {grid,source} from './lab/client.js';
import {esc} from './ui.js';
const labels={join:'JOIN · Ghép hai quan hệ',group:'GROUP BY và HAVING',nested:'Truy vấn lồng',logic:'Thứ tự xử lý logic',trigger:'Trigger nhiều dòng',cursor:'Cursor',procedure:'Thủ tục có OUTPUT',function:'Hàm vô hướng',transaction:'Giao dịch'};
const show=(cols,rows,keys=[])=>grid(cols,rows,keys);
export function simulate(root,d,id){
 const nv=d.tables[0].rows,pb=d.tables[1].rows;
 root.innerHTML='<h1>Mô phỏng từng bước</h1><p>Các mô hình giáo dục dùng bản sao dữ liệu nhân viên. Mỗi bước biểu diễn quy tắc của ví dụ; mã T-SQL cần chạy trong SSMS để kiểm chứng.</p><div class="panel cur-topic workform"><label>Chuyên đề <select id="kind">'+Object.entries(labels).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')+'</select></label><div id="params"></div><div id="frame"></div><div class="cur-actions"><button id="prev">Bước trước</button><button id="next" class="cur-primary">Bước tiếp theo</button></div></div>';
 const $=s=>root.querySelector(s), kind=$('#kind');kind.value=labels[id]?id:'join';let step=0,frames=[];
 const opts=values=>'<select>'+values.map(v=>'<option>'+v+'</option>').join('')+'</select>';
 function setup(){
 const k=kind.value,params=$('#params');let inputs='';
 if(k==='join')inputs='<label>Kiểu nối '+opts(['INNER JOIN','LEFT JOIN','RIGHT JOIN','FULL OUTER JOIN'])+'</label>';
 if(k==='group')inputs='<label>HAVING COUNT(*) ≥ <input type="number" value="2" min="0" max="10"></label>';
 if(k==='nested')inputs=opts(['Không tương quan','Tương quan theo phòng']);
 if(k==='trigger')inputs='<label>Thao tác '+opts(['UPDATE','INSERT','DELETE'])+'</label><label> Lương dòng thứ hai <input type="number" value="-1"></label>';
 if(k==='transaction')inputs=opts(['COMMIT','ROLLBACK']);
 if(['procedure','function'].includes(k))inputs='<label>@MaPB '+opts(pb.map(r=>r[0]).concat(['NULL']))+'</label>';
 params.innerHTML=inputs;params.oninput=build;build();
 }
 function build(){
 step=0;frames=[];const push=(title,html)=>frames.push({title,html}), k=kind.value,val=$('#params select')?.value,num=Number($('#params input')?.value);
 const emp=nv.map(r=>[r[0],r[2],r[4]]),ec=['MaNV','MaPB','Luong'],dep=pb.map(p=>p.slice(0,2)),pc=['MaPB','TenPB'];
 const groups=dep.map(([p])=>{const rows=emp.filter(r=>r[1]===p),v=rows.map(r=>r[2]),sum=v.reduce((a,b)=>a+b,0);return [p,v.length,sum,sum/v.length,Math.min(...v),Math.max(...v)]}),gc=['MaPB','COUNT','SUM','AVG','MIN','MAX'];
 if(k==='join'){
 const left=emp.filter(r=>r[1]!=='PB04'),right=dep.filter(r=>r[0]!=='PB03');push('Hai quan hệ đầu vào','<p>Lọc PB04 khỏi nhân viên và PB03 khỏi phòng ban để quan sát dòng không ghép được.</p>'+show(ec,left,['MaPB'])+show(pc,right,['MaPB']));
 const pairs=left.flatMap(a=>right.filter(b=>b[0]===a[1]).map(b=>[a[0],a[1],b[0],b[1]])),cols=['MaNV','nv.MaPB','pb.MaPB','TenPB'];push('ON nv.MaPB = pb.MaPB',show(cols,pairs));
 const unmatchedL=left.filter(a=>!right.some(b=>a[1]===b[0])).map(a=>[a[0],a[1],null,null]),unmatchedR=right.filter(b=>!left.some(a=>a[1]===b[0])).map(b=>[null,null,...b]);push('Các dòng không có đối tác',show(cols,[...unmatchedL,...unmatchedR]));push(val,show(cols,[...pairs,...(/LEFT|FULL/.test(val)?unmatchedL:[]),...(/RIGHT|FULL/.test(val)?unmatchedR:[])]));
 }else if(k==='group'){
 push('Dữ liệu ban đầu',show(ec,emp));push('Chia nhóm theo MaPB',dep.map(([p])=>'<h3>'+p+'</h3>'+show(ec,emp.filter(r=>r[1]===p))).join(''));push('Tính các hàm tổng hợp',show(gc,groups));push('Giữ nhóm có ít nhất '+num+' nhân viên',show(gc,groups.filter(g=>g[1]>=num)));
 }else if(k==='nested'){
 const correlated=val.startsWith('Tương'),avg=emp.reduce((s,r)=>s+r[2],0)/emp.length;
 push('Đọc truy vấn','<pre>'+esc('SELECT n.MaNV, n.Luong FROM NhanVien AS n\nWHERE n.Luong > (SELECT AVG(CAST(i.Luong AS decimal(18,2)))\n  FROM NhanVien AS i'+(correlated?' WHERE i.MaPB = n.MaPB':'')+');')+'</pre>');
 push('Truy vấn trong',correlated?show(['MaPB','AVG'],groups.map(g=>[g[0],g[3]])):show(['AVG'],[[avg]]));push('Lọc truy vấn ngoài',show(['MaNV','Luong'],emp.filter(r=>r[2]>(correlated?groups.find(g=>g[0]===r[1])[3]:avg)).map(r=>[r[0],r[2]])));
 }else if(k==='logic'){
 const joined=emp.map(e=>[...e,dep.find(p=>p[0]===e[1])[1]]),filtered=joined.filter(r=>r[2]>=8000000), grouped=dep.map(p=>[p[1],filtered.filter(r=>r[3]===p[1]).length]),having=grouped.filter(g=>g[1]>=2),ordered=[...having].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'vi'));
 push('FROM','<pre>SELECT DISTINCT TOP (2) p.TenPB, COUNT(*) AS SoNV\nFROM NhanVien n JOIN PhongBan p ON n.MaPB=p.MaPB\nWHERE n.Luong >= 8000000 GROUP BY p.TenPB\nHAVING COUNT(*) >= 2 ORDER BY SoNV DESC, p.TenPB;</pre><p>Thứ tự logic dùng để học. Bộ tối ưu quyết định kế hoạch vật lý.</p>'+show(ec,emp));push('ON','<p>So khớp MaPB ở hai bảng.</p>'+show(pc,dep));push('JOIN',show([...ec,'TenPB'],joined));push('WHERE',show([...ec,'TenPB'],filtered));push('GROUP BY',show(['TenPB','Số dòng'],grouped));for(const clause of ['HAVING','SELECT','DISTINCT','ORDER BY','TOP'])push(clause,show(['TenPB','SoNV'],clause==='TOP'?ordered.slice(0,2):clause==='ORDER BY'?ordered:having));
 }else if(k==='trigger'||k==='transaction'){
 const before=emp.slice(0,2),cols=ec,old=val==='INSERT'?[]:before,changed=val==='DELETE'?[]:before.map((a,i)=>[a[0],a[1],i===0?a[2]+100000:k==='trigger'?num:a[2]+100000]),rejected=changed.some(r=>r[2]<0);
 push('Trước thao tác',show(cols,old)+(val==='INSERT'?'<p>Minh họa chèn hai dòng vào bản sao đang rỗng.</p>':''));
 push(k==='trigger'?val:'BEGIN TRANSACTION · UPDATE',show(cols,changed));
 if(k==='trigger'){push('Bảng chuyển tiếp','<h3>inserted</h3>'+show(cols,changed)+'<h3>deleted</h3>'+show(cols,old));push('Kiểm tra tất cả dòng của inserted','<pre>IF EXISTS (SELECT 1 FROM inserted WHERE Luong &lt; 0)\n    ROLLBACK TRANSACTION;</pre>');push(rejected?'ROLLBACK toàn bộ thao tác':'Chấp nhận thao tác',show(cols,rejected?old:changed))}
 else{push('Trạng thái chưa commit',show(cols,changed));push(val,show(cols,val==='COMMIT'?changed:old))}
 }else if(k==='cursor'){
 push('DECLARE và OPEN',show(ec,emp));let sum=0;for(const row of emp){sum+=row[2];push('FETCH NEXT · @@FETCH_STATUS = 0',show(['@MaNV','@Luong','@Tong'],[[row[0],row[2],sum]]))}push('Hết dòng · @@FETCH_STATUS = −1','<p>Thoát WHILE, CLOSE rồi DEALLOCATE. Tổng lương: '+sum+'. Có thể dùng SUM(Luong) để xử lý theo tập hợp.</p>');
 }else{const rows=emp.filter(r=>r[1]===val),isProc=k==='procedure';push('Tham số đầu vào',show(['@MaPB'],[[val==='NULL'?null:val]]));push('Rẽ nhánh',val==='NULL'?'<p>@MaPB IS NULL: trả 0 theo quy ước của ví dụ.</p>':'<p>Lọc các dòng cùng mã phòng.</p>'+show(ec,rows));push('Biến cục bộ',show(['@SoNV'],[[rows.length]]));push(isProc?'Gán tham số OUTPUT':'RETURN giá trị đơn',show([isProc?'@KetQua OUTPUT':'Giá trị hàm'],[[rows.length]]))}
 display();
 }
 function display(){const f=frames[step];$('#frame').innerHTML='<small>Bước '+(step+1)+' / '+frames.length+'</small><h2>'+esc(f.title)+'</h2>'+f.html+'<p>'+(kind.value==='transaction'?'Kiến thức bổ sung · <a href="https://learn.microsoft.com/en-us/sql/t-sql/language-elements/transactions-transact-sql">Microsoft Learn · Transactions</a>':source(['trigger','cursor','procedure','function','transaction'].includes(kind.value)?'tsql':'sql',({trigger:117,cursor:50,procedure:59,function:90,transaction:1,group:99,logic:43,nested:75,join:60})[kind.value]))+'</p>';$('#prev').disabled=!step;$('#next').disabled=step===frames.length-1}
 $('#prev').onclick=()=>{step--;display()};$('#next').onclick=()=>{step++;display()};kind.onchange=setup;setup()
}

