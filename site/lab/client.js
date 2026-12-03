const files = {};
export function dataFile(name) {
  if (!files[name]) files[name] = fetch(new URL('../data/' + name + '.json',import.meta.url)).then(r => {
    if (!r.ok) throw Error('Không tải được ' + name);
    return r.json();
  }).catch(err => { delete files[name]; throw err; });
  return files[name];
}
const snapshots = new Map();
let pending = false;
export function resetDataset(key) { snapshots.delete(key); }

export async function run(action,key,sql,exercise=null) {
  if (pending) throw Error('Đang xử lý câu lệnh trước.');
  const databases = await dataFile('lab-databases');
  pending = true;
  return new Promise((resolve,reject) => {
    let worker, timer;
    const finish = () => { clearTimeout(timer); worker?.terminate(); pending = false; };
    try {
      worker = new Worker(new URL('./sql-worker.js',import.meta.url));
      timer = setTimeout(() => { finish(); reject(Error('Dừng truy vấn sau 10 giây. Hãy thu hẹp phép nối hoặc điều kiện lặp.')); },10000);
      worker.onmessage = ({data}) => {
        finish();
        if (data.error) { reject(Error(data.error)); return; }
        if (data.value.bytes) snapshots.set(key,data.value.bytes);
        resolve(data.value);
      };
      worker.onerror = () => { finish(); reject(Error('Trình duyệt không tải được SQL.js. Hãy mở website qua HTTP và kiểm tra tệp WASM.')); };
      worker.postMessage({action,dataset:databases[key],sql,exercise,bytes:snapshots.get(key)});
    } catch (error) { finish(); reject(error); }
  });
}
export function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
}
export function grid(columns,rows,marked=[]) {
  const html = escapeHTML;
  return '<div class="lab-scroll"><table class="lab-table"><thead><tr>' +
    columns.map(c=>'<th class="'+(marked.includes(c)?'lab-key':'')+'">'+html(c)+'</th>').join('') +
    '</tr></thead><tbody>' + rows.map(row=>'<tr>'+row.map((v,i)=>'<td class="'+(marked.includes(columns[i])?'lab-key':'')+'">'+(v===null?'<em>NULL</em>':html(v))+'</td>').join('')+'</tr>').join('')+
    '</tbody></table></div>'+(!rows.length?'<p class="lab-note">0 dòng.</p>':'');
}
export const source = (code,page) => '<a class="lab-source" href="#library/'+code+'/'+page+'">'+({sql:'Baigiang4_NgonnguSQL.pdf',tsql:'Baigiang5_LaptrinhTSQL.pdf'}[code])+' · tr. '+page+' ↗</a>';
export function complete(id) {
  let stored;
  try { stored = JSON.parse(localStorage.getItem('study.exercises') || '[]'); } catch { stored = []; }
  if (!Array.isArray(stored)) stored = [];
  if (!stored.includes(id)) localStorage.setItem('study.exercises',JSON.stringify([...stored,id]));
}
