import {esc,readIds} from './ui.js';
import {data} from './curriculum.js';
const shuffle=items=>{let a=[...items];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const norm=s=>s.trim().replace(/\s+/g,' ').toUpperCase();
export async function quiz(root,summary,param,sub){
 const [bank,oral]=await Promise.all([data('quiz'),data('oral')]), wrong=new Set(readIds('dsh.wrong'));
 root.classList.add('cur-quiz');
 root.innerHTML='<h1>Trắc nghiệm & thi thử</h1><p>'+bank.length+' câu trắc nghiệm và '+oral.length+' câu vấn đáp theo đề cương 03EG. Kỳ thi chính thức là vấn đáp trên bài tập lớn.</p><div class="panel cur-topic"><label>Chế độ <select id="mode">'+Object.entries({quick:'Ôn nhanh · 5 câu',topic:'Theo bài trong đề cương',wrong:'Luyện câu sai',hard:'Luyện câu khó',exam:'Thi thử · 10 câu / 10 phút',oral:'Vấn đáp tự đánh giá'}).map(([v,t])=>'<option value="'+v+'">'+t+'</option>').join('')+'</select></label> <label id="topic">Bài <select>'+summary.topics.map(t=>'<option value="'+t.id+'">'+t.id+'. '+esc(t.title)+'</option>').join('')+'</select></label> <button class="cur-primary" id="begin">Bắt đầu</button></div><div id="questions"></div>';
 const mode=root.querySelector('#mode'),topic=root.querySelector('#topic'),select=topic.querySelector('select'),box=root.querySelector('#questions');let timer;
 if([...mode.options].some(o=>o.value===param))mode.value=param;if(sub)select.value=sub;
 mode.onchange=()=>topic.hidden=mode.value!=='topic';mode.onchange();
 function start(){
 clearInterval(timer);const m=mode.value;let pool=bank;
 if(m==='wrong')pool=bank.filter(q=>wrong.has(q.id));if(m==='topic')pool=bank.filter(q=>q.section.split('.')[0]===select.value);
 if(m==='hard')pool=bank.filter(q=>q.level!=='Cơ bản');if(m==='oral')pool=oral;
 const items=shuffle(pool).slice(0,m==='quick'?5:m==='exam'?10:pool.length).map(q=>({...q,options:shuffle(q.options||[])}));
 if(!items.length){box.innerHTML='<p>Chưa có câu trong lựa chọn này.</p>';return}
 box.innerHTML='<form><div class="cur-actions"><h2>'+items.length+' câu luyện tập</h2><time></time></div>'+items.map((q,i)=>'<article class="panel cur-topic"><h2>'+ (i+1)+'. '+esc(q.prompt)+'</h2>'+(q.type==='essay'?'<textarea aria-label="Bài trả lời"></textarea>':q.type==='fill'?'<input aria-label="Điền cú pháp">':q.options.map((o,k)=>'<label class="cur-choice"><input name="q'+i+'" type="'+(q.type==='multiple'?'checkbox':'radio')+'" value="'+k+'">'+esc(o)+'</label>').join(''))+'</article>').join('')+'<button class="cur-primary">Nộp bài</button></form>';
 let submitted=false;const form=box.querySelector('form');
 const submit=()=>{if(submitted)return;submitted=true;clearInterval(timer);let score=0;const saved=new Set(readIds('dsh.wrong'));
 form.querySelectorAll('article').forEach((el,i)=>{const q=items[i];let correct=false;
 if(q.type!=='essay'){const answers=q.type==='fill'?[el.querySelector('input').value]:[...el.querySelectorAll(':checked')].map(v=>q.options[Number(v.value)]);
 correct=q.type==='fill'?q.correct.some(s=>norm(s)===norm(answers[0])):answers.length===q.correct.length&&q.correct.every(s=>answers.includes(s));
 if(correct){score++;saved.delete(q.id);wrong.delete(q.id)}else{saved.add(q.id);wrong.add(q.id)}el.classList.add(correct?'cur-correct':'cur-wrong')}
 el.querySelectorAll('input,textarea').forEach(v=>v.disabled=true);
 el.insertAdjacentHTML('beforeend','<h3>'+(q.type==='essay'?'Gợi ý và tiêu chí tự đánh giá':(correct?'Đúng':'Cần ôn lại')+' · '+esc(q.correct.join(', ')))+'</h3><p>'+esc(q.explanation)+'</p><a href="#outline/'+q.section+'">Ôn mục '+q.section+'</a>'+(q.lab?' · <a href="#join/'+esc(q.lab)+'">Thử trên lab nối bảng</a>':'')+(q.doc?' · <a href="#library/'+q.doc+'/'+q.page+'">Nguồn, tr. '+q.page+'</a>':''))});
 localStorage.setItem('dsh.wrong',JSON.stringify([...saved]));form.querySelector('button').remove();form.querySelector('h2').textContent=m==='oral'?'Đối chiếu bài trả lời với gợi ý':'Kết quả: '+score+'/'+items.length+' câu đúng';form.scrollIntoView();};
 form.onsubmit=e=>{e.preventDefault();submit()};
 if(m==='exam'){const end=Date.now()+600000;const tick=()=>{if(!root.isConnected){clearInterval(timer);return}const s=Math.max(0,Math.ceil((end-Date.now())/1000));form.querySelector('time').textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');if(s===0)submit()};timer=setInterval(tick,500);tick()}
 }
 root.querySelector('#begin').onclick=start;if(param)start();
}


