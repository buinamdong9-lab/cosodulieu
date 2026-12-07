import { esc, icon, readIds } from './ui.js';
import { canAccessProtected, getProtectedFileUrl, loadProtectedJson, renderGate } from './auth.js';

const sources = {
  '4': ['sql', 'Baigiang4_NgonnguSQL.pdf'],
  '5': ['tsql', 'Baigiang5_LaptrinhTSQL.pdf'],
  a: ['admin', 'Chuong4_1_HequantriSQLServer.pdf']
};
const datasets = new Map();
const fold = value => String(value).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
const routeFor = (page, item) => '#' + page + '/' + item.id;
function sourceLink(src) {
  const [doc, page] = src.split(':');
  if (doc === 'm') return '<a href="https://learn.microsoft.com/en-us/sql/t-sql/' + esc(page) + '" target="_blank" rel="noopener">Microsoft Learn · tài liệu bổ sung ↗</a>';
  const [id, name] = sources[doc];
  return '<a href="#library/' + id + '/' + page + '">' + name + ' · tr. ' + page + '</a>';
}
function codeBlock(title, code) {
  return '<section class="ref-code"><header><h3>' + esc(title) + '</h3><button type="button" data-copy>Sao chép</button></header><pre tabindex="0"><code>' + esc(code) + '</code></pre></section>';
}
function referenceDetail(card) {
  return '<p>' + esc(card.purpose) + '</p>' + codeBlock('Cú pháp tổng quát', card.syntax)
    + '<h3>Các thành phần</h3><p>' + esc(card.parts) + '</p>'
    + codeBlock('Ví dụ cơ bản', card.basic) + codeBlock('Ví dụ nâng cao', card.advanced)
    + '<h3>Lưu ý và lỗi thường gặp</h3><p>' + esc(card.tip) + '</p>';
}
function exerciseDetail(card) {
  const example = card.call ? codeBlock('Gọi trong batch mới', card.call) : '';
  const alternative = card.alternative ? codeBlock('Cách giải theo tập hợp', card.alternative) : '';
  const checked = readIds('study.exercises').includes(card.id);
  const tests = card.testSql ? '<details><summary>Tự kiểm tra trong SQL Server</summary><p>Chọn một database thực hành mới, trống cho mỗi bài. Chạy tệp dữ liệu, tạo hàm hoặc trigger của bạn trong batch riêng, rồi chạy mã kiểm tra bên dưới.</p><a download href="data/function-trigger-practice.sql" data-protected-dl="data/function-trigger-practice.sql">Tải tệp SQL tạo bảng và dữ liệu thử</a><p>' + esc(card.testNote) + '</p>' + codeBlock('Mã kiểm tra trong SSMS', card.testSql) + '</details>' : '';
  return '<p>' + esc(card.question) + '</p><details><summary>Gợi ý giải bài</summary><p>' + esc(card.hint || card.explanation) + '</p></details>'
    + '<label class="ref-draft">Bài làm của bạn<textarea rows="6" spellcheck="false" placeholder="Viết lời giải T-SQL…" data-draft></textarea></label>'
    + tests + '<details><summary>Xem lời giải và tiêu chí đối chiếu</summary>'
    + codeBlock('Lời giải T-SQL', card.code) + example + '<h3>Các bước xử lý</h3><p>' + esc(card.explanation) + '</p>'
    + '<h3>Tình huống kiểm tra</h3><p>' + esc(card.check) + '</p><h3>Kết quả cần đạt</h3><p>' + esc(card.expected) + '</p>'
    + alternative + '</details><button type="button" data-complete aria-pressed="' + checked + '">' + (checked ? '✓ Đã tự đối chiếu' : 'Đánh dấu đã tự đối chiếu') + '</button>';
}
function attachCopy(root) {
  root.onclick = async event => {
    const dl = event.target.closest('[data-protected-dl]');
    if (dl) {
      event.preventDefault();
      try {
        const url = await getProtectedFileUrl(dl.dataset.protectedDl, { download: true });
        window.open(url, '_blank', 'noopener');
      } catch (err) {
        alert(err.message || 'Không thể tải tệp.');
      }
      return;
    }
    const button = event.target.closest('[data-copy]');
    if (!button) return;
    const code = button.closest('.ref-code').querySelector('code');
    try {
      await navigator.clipboard.writeText(code.textContent);
      button.textContent = 'Đã sao chép';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(code);
      window.getSelection().removeAllRanges();
      window.getSelection().addRange(range);
      button.textContent = 'Đã chọn mã · Ctrl/Cmd+C';
    }
  };
}
function bindStudy(root, card) {
  const draft = root.querySelector('[data-draft]');
  const key = 'study.draft.' + card.id;
  try { draft.value = localStorage.getItem(key) || ''; } catch { /* Editing remains available. */ }
  draft.oninput = () => { try { localStorage.setItem(key,draft.value); } catch { /* The current draft remains visible. */ } };
  const button = root.querySelector('[data-complete]');
  button.onclick = () => {
    const ids = new Set(readIds('study.exercises'));
    if (ids.has(card.id)) ids.delete(card.id);
    else ids.add(card.id);
    try {
      localStorage.setItem('study.exercises', JSON.stringify([...ids]));
      button.setAttribute('aria-pressed', String(ids.has(card.id)));
      button.textContent = ids.has(card.id) ? '✓ Đã tự đối chiếu' : 'Đánh dấu đã tự đối chiếu';
    } catch { button.textContent = 'Trình duyệt chưa cho phép lưu tiến độ'; }
  };
}
async function getData(file) {
  if (!datasets.has(file)) {
    const response = await fetch(new URL('data/' + file + '.json', import.meta.url));
    if (!response.ok) throw Error('Không đọc được dữ liệu tra cứu.');
    datasets.set(file, await response.json());
  }
  return datasets.get(file);
}
export async function renderReference(route, root) {
  if (!document.querySelector('#reference-css')) {
    const css = document.createElement('link');
    css.id='reference-css'; css.rel='stylesheet'; css.href=new URL('reference.css', import.meta.url);
    document.head.append(css);
  }
  const [page, id] = route.split('/');
  const isExercise = page === 'tsql';
  if (isExercise && !canAccessProtected()) {
    renderGate(root, {
      title: 'Lập trình T-SQL dành cho học viên',
      description: '32 bài thực hành Function và Trigger kèm mã kiểm thử và lời giải SQL Server thuộc nhóm học liệu bảo vệ. Đăng nhập bằng tài khoản học viên để truy cập.'
    });
    return;
  }
  const title = isExercise ? 'Lập trình T-SQL' : 'Tra cứu cú pháp SQL Server';
  const items = isExercise ? await loadProtectedJson('data/programming.json') : await getData('reference');
  const groupKey = isExercise ? 'topic' : 'group';
  const groups = [...new Set(items.map(item => item[groupKey]))];
  const intro = isExercise ? 'Viết lời giải, kiểm tra trên SQL Server và đối chiếu từng tình huống.' : 'Tìm câu lệnh, xem cú pháp và đối chiếu hai ví dụ trên cùng lược đồ.';
  root.className = 'ref-view';
  if (id) {
    const card = items.find(row => row.id === id);
    if (!card) throw Error('Không tìm thấy mục đã chọn.');
    const matchingRef = isExercise ? (await getData('reference')).find(row => row.title === card.topic) : null;
    root.innerHTML = '<a href="#' + page + '">← ' + title + '</a><article class="ref-detail panel"><div class="ref-meta">' + esc(card[groupKey]) + (card.level ? ' · ' + esc(card.level) : '') + '</div><h1>' + esc(card.title) + '</h1>'
      + (matchingRef ? '<a href="#reference/' + matchingRef.id + '">Tra cú pháp ' + esc(card.topic) + ' →</a>' : '')
      + (isExercise ? exerciseDetail(card) : referenceDetail(card))
      + '<footer>' + sourceLink(card.src) + '<p>Lược đồ ví dụ · ' + sourceLink('4:15') + '–17. ' + (card.testSql ? 'Lời giải mẫu đã chạy đạt ca thử đi kèm trên SQL Server LocalDB 17.0.' : isExercise ? 'Bài tự luyện biên soạn từ chuyên đề, cần kiểm chứng lời giải bằng SQL Server Management Studio. Mỗi bài dùng cơ sở dữ liệu thực hành riêng.' : 'Các mã đầu vào minh họa cần khớp dữ liệu thực hành khi chạy.') + '</p></footer></article>';
    attachCopy(root);
    if (isExercise) bindStudy(root, card);
    return;
  }
  root.innerHTML = '<div class="pagehead"><h1>' + title + '</h1><p>' + intro + '</p></div>'
    + (!isExercise ? '<details class="ref-order"><summary>Thứ tự viết và thứ tự xử lý logic của SELECT</summary><h3>Thứ tự viết</h3><p>SELECT [DISTINCT] [TOP] → FROM và JOIN … ON → WHERE → GROUP BY → HAVING → ORDER BY.</p><h3>Thứ tự xử lý logic</h3><p>FROM → ON → JOIN → WHERE → GROUP BY → HAVING → SELECT → DISTINCT → ORDER BY → TOP.</p><p>Bí danh tạo ở SELECT dùng được trong ORDER BY. Kế hoạch vật lý do SQL Server lựa chọn có thể thực hiện các phép toán theo thứ tự khác.</p>' + sourceLink('m:queries/select-transact-sql') + '</details>' : '')
    + '<div class="ref-controls"><label>' + icon('search') + '<input type="search" aria-label="Tìm trong danh sách" placeholder="' + (isExercise ? 'Tìm bài lập trình…' : 'Tìm câu lệnh, ví dụ…') + '"></label><select aria-label="Nhóm nội dung"><option value="">Tất cả nhóm</option>' + groups.map(g => '<option>' + esc(g) + '</option>').join('') + '</select>'
    + (isExercise ? '<select aria-label="Mức độ"><option value="">Mọi mức độ</option><option>Cơ bản</option><option>Nâng cao</option><option>Khó</option></select>' : '')
    + '</div><div class="ref-results"></div>';
  const search = root.querySelector('input');
  const [group, level] = root.querySelectorAll('select');
  const results = root.querySelector('.ref-results');
  function filter() {
    const q = fold(search.value.trim());
    const matches = items.filter(item => (!group.value || item[groupKey] === group.value)
      && (!level?.value || item.level === level.value)
      && fold([item.title,item.question,item.purpose,item.topic,item.basic,item.advanced,item.tip,item.code].join(' ')).includes(q));
    results.innerHTML = matches.length ? groups.map(g => {
      const rows=matches.filter(item => item[groupKey]===g);
      if (!rows.length) return '';
      return '<section class="panel ref-list"><header><h2>' + esc(g) + '</h2><small>' + rows.length + ' mục</small></header>'
        + rows.map(item => '<a href="' + routeFor(page,item) + '"><div><strong>' + esc(item.title) + '</strong><small>' + esc(item.level ? item.level + ' · ' + item.question : item.purpose) + '</small></div><span aria-hidden="true">›</span></a>').join('') + '</section>';
    }).join('') : '<p role="status">Không tìm thấy nội dung phù hợp.</p>';
  }
  search.oninput=filter; group.onchange=filter;
  if (level) level.onchange=filter;
  filter();
}
