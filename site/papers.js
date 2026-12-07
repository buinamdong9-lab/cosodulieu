import {esc} from './ui.js';
import {canAccessProtected, getProtectedFileUrl, loadProtectedJson, renderGate} from './auth.js';

const types=['SQL cơ bản','SQL nâng cao','Thủ tục','Hàm','Trigger'];
const download='<a href="data/gv-detai.sql" data-protected-dl="data/gv-detai.sql" download>Tải SQL tạo bảng và dữ liệu mẫu</a>';
function schema(){
  return '<details class="panel cur-topic"><summary>Lược đồ và quy ước làm bài</summary><figure><img src="figures/gv-detai.png" alt="Sơ đồ năm bảng DonVi, Giaovien, ThanNhan, DeTai và ThamGia"><figcaption>Sơ đồ do người học cung cấp.</figcaption></figure><p>ThamGia có khóa (MaGV, MaDT); ThanNhan có khóa (MaGV, HotenTN). DonVi liên kết với Giaovien và DeTai qua MaDV.</p><p>Kiểu cột và các dòng mẫu được biên soạn cho bộ đề. Quy ước MaTDV là mã trưởng đơn vị, MaNGT là mã người giới thiệu; hai cột này không có khóa ngoại trong script. NgayKT là hạn kết thúc dự kiến, NgayNT là ngày nghiệm thu. Điểm dùng thang 10, NULL là chưa chấm.</p><p>Mỗi câu bắt đầu từ dữ liệu ban đầu và chỉ có quy tắc trigger của riêng câu đó. Trong SSMS, chạy script trên database thực hành mới, trống. Dùng batch riêng cho CREATE PROCEDURE, FUNCTION hoặc TRIGGER. Để thử UPDATE, DELETE mà giữ dữ liệu cho câu sau, dùng BEGIN TRANSACTION và ROLLBACK.</p>'+download+'</details>';
}
function question(q,i){
  const example=q.example?'<h3>'+ (i===4?'Lệnh thử trigger':'Lời gọi kiểm tra')+'</h3><pre>'+esc(q.example)+'</pre>':'';
  return '<article class="panel cur-topic workform"><h2>Câu '+(i+1)+' · '+types[i]+'</h2><p>'+esc(q.prompt)+'</p><label>Bài làm T-SQL<textarea rows="5" spellcheck="false" data-draft="'+i+'"></textarea></label><details><summary>Xem lời giải và kết quả mẫu</summary><pre>'+esc(q.sql)+'</pre>'+example+'<h3>Kết quả trên SQL Server LocalDB</h3>'+(q.error?'<p>Lệnh thử phải bị trigger từ chối. Mã lỗi bên dưới thuộc lời giải mẫu.</p>':'')+'<pre>'+esc(q.result)+'</pre></details></article>';
}
function bindProtectedDownloads(root){
  root.querySelectorAll('[data-protected-dl]').forEach(link=>{
    link.onclick=async e=>{
      e.preventDefault();
      const target=link.dataset.protectedDl;
      try{
        const url=await getProtectedFileUrl(target,{download:true});
        window.open(url,'_blank','noopener');
      }catch(err){
        alert(err.message||'Không thể tải tệp.');
      }
    };
  });
}
export async function renderPapers(route,root){
  root.classList.add('papers-view');
  if(!canAccessProtected()){
    renderGate(root,{
      title:'30 đề SQL Server dành cho học viên',
      description:'Bộ 30 đề (150 câu kèm lời giải và kết quả chạy SQL Server LocalDB) thuộc nhóm học liệu bảo vệ. Đăng nhập bằng tài khoản học viên để truy cập.'
    });
    return;
  }
  const bank=await loadProtectedJson('data/gv-exams.json'), id=route.split('/')[1];
  if(!id){
    root.innerHTML='<h1>30 đề thực hành SQL Server</h1><p>Mỗi đề gồm hai câu SQL, một thủ tục, một hàm và một trigger trên cùng cơ sở dữ liệu giáo viên tham gia đề tài.</p><p>'+download+' · <a href="data/30-de-giao-vien.md" data-protected-dl="data/30-de-giao-vien.md" download>Tải 30 đề để tự làm</a></p>'+schema()+'<div class="cur-grid workresult">'+bank.map(exam=>'<a class="panel cur-topic" href="#papers/'+exam.id+'"><h2>'+esc(exam.title)+'</h2><small>Trọng tâm câu 2</small><p>'+esc(exam.questions[1].prompt)+'</p></a>').join('')+'</div>';
    bindProtectedDownloads(root);
    return;
  }
  const exam=bank.find(x=>String(x.id)===id);
  if(!exam)throw Error('Không tìm thấy đề.');
  const jump='<select aria-label="Chọn đề">'+bank.map(e=>'<option value="'+e.id+'" '+(exam===e?'selected':'')+'>'+e.title+'</option>').join('')+'</select>';
  root.innerHTML='<a href="#papers">‹ Danh sách 30 đề</a><div class="cur-actions"><h1>'+exam.title+' · Giáo viên tham gia đề tài</h1>'+jump+'</div><p>Làm từng câu trên dữ liệu ban đầu. Bài nháp lưu trong trình duyệt này. Mở lời giải sau khi làm để đối chiếu với kết quả đã chạy trên SQL Server.</p>'+schema()+'<div class="workresult">'+exam.questions.map(question).join('')+'</div>';
  bindProtectedDownloads(root);
  root.querySelector('select').onchange=e=>location.hash='papers/'+e.target.value;
  for(const input of root.querySelectorAll('textarea')){
    const key='study.paper.gv.'+id+'.'+input.dataset.draft;
    input.value=localStorage.getItem(key)||'';
    input.oninput=()=>localStorage.setItem(key,input.value);
  }
}
