import {esc,icon,readIds} from './ui.js';
const tile=(symbol,color)=>'<span class="tile '+color+'">'+icon(symbol)+'</span>';
export async function dashboard(root,summary){
 const sections=summary.topics.flatMap(t=>t.sections), learned=new Set(readIds('dsh.learned'));
 const done=sections.filter(s=>learned.has(s.id)).length, pct=Math.round(100*done/sections.length);
 const next=sections.find(s=>!learned.has(s.id))||sections[0];
 const completed=readIds('study.exercises').length;
 const wrong=readIds('dsh.wrong').length;
 const stats=[['book','mint',sections.length,'Mục trong đề cương','#outline'],['check','blue',done,'Mục đã ôn tập','#outline'],['terminal','amber',completed,'Bài tập hoàn thành','#exercises'],['chart','purple',pct+'%','Tiến độ đề cương','#outline']];
 root.innerHTML=`<header class="pagehead"><h1>Tổng quan học tập</h1><p>Theo dõi tiến độ và tiếp tục ôn tập học phần Cơ sở dữ liệu.</p></header>
 <section class="hero"><div class="hero-copy"><span class="eyeline"><i></i> HỌC PHẦN 03EG</span><h2>Ôn tập Cơ sở dữ liệu</h2><p>13 bài theo đề cương · 4 tín chỉ · SQL Server</p><a class="start" href="#outline/${esc(next.id)}">${icon('book')}${done?'Tiếp tục ôn tập':'Bắt đầu ôn tập'}</a></div><img src="database.svg" alt="" class="hero-art"></section>
 <div class="numbers">${stats.map(([i,c,n,s,url])=>`<a href="${url}">${tile(i,c)}<span><strong>${n}</strong><small>${s}</small></span></a>`).join('')}</div>
 <div class="homecols"><section class="panel topics"><div class="panelhead"><div><h2>Lộ trình ôn tập</h2><p>Các bài học theo thứ tự đề cương</p></div><a href="#outline">Xem tất cả</a></div>${summary.topics.slice(0,5).map((t,i)=>`<a class="topicrow" href="#outline/${esc(t.sections[0].id)}">${tile(['layers','graph','grid','logic','key'][i],['mint','blue','purple','amber','mint'][i])}<span><small>BÀI ${t.id.padStart(2,'0')}</small><b>${esc(t.title)}</b><em>${t.sections.filter(s=>learned.has(s.id)).length}/${t.sections.length} mục đã học</em></span><span class="chev">›</span></a>`).join('')}</section>
 <div class="homeright"><section class="panel quick"><h2>Thực hành nhanh</h2><a class="lablink" href="#lab"><span>${icon('terminal')} SQL Playground</span><code><i>SELECT</i> *<br><i>FROM</i> NhanVien;</code><b>Mở trình thực hành ›</b></a>
 <a class="toolrow" href="#reference">${tile('code','purple')}<span><b>Tra cứu cú pháp</b><small>SQL Server & T-SQL</small></span></a>
 <a class="toolrow" href="#exercises">${tile('list','amber')}<span><b>Bài tập trọng tâm</b><small>Truy vấn từ cơ bản đến khó</small></span></a></section>
 <section class="panel quick"><h2>Ôn lại câu sai</h2><p>${wrong?'Còn '+wrong+' câu cần xem lại.':'Chưa có câu sai được ghi nhận.'}</p><a href="#quiz/${wrong?'wrong':''}">${wrong?'Luyện lại câu sai':'Luyện trắc nghiệm'}</a></section></div></div>
 <footer>Đề cương học phần 03EG năm 2026 gồm 13 bài và 45 mục. Số câu hỏi ôn thi riêng trong đề cương: 0. <a href="#library/outline/4">Xem tài liệu gốc</a></footer>`;
 if(wrong){
   const ids=new Set(readIds('dsh.wrong')),bank=await fetch('data/quiz.json').then(r=>r.json());
   const list=document.createElement('ul');
   for(const q of bank.filter(q=>ids.has(q.id))){const li=document.createElement('li'),a=document.createElement('a');a.href='#outline/'+q.section;a.textContent=q.prompt;li.append(a);list.append(li)}
   root.querySelector('.quick:last-child p').after(list);
 }
}
