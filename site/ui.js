export const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const readIds = key => {try {const data=JSON.parse(localStorage.getItem(key)); return Array.isArray(data)?data:[]}catch{return []}};
export const paths = {
home:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
book:'M3 4q5-2 9 1 4-3 9-1v15q-5-2-9 1-4-3-9-1z M12 5v15',
layers:'m12 3 10 5-10 5L2 8z M2 12l10 5 10-5 M2 16l10 5 10-5',
code:'m8 7-5 5 5 5 M16 7l5 5-5 5 M14 4l-4 16',
terminal:'M3 4h18v16H3z M6 8l4 4-4 4 M13 16h5',
list:'M8 5h13 M8 12h13 M8 19h13 M3 5h.01 M3 12h.01 M3 19h.01',
graph:'M9 3h6v5H9z M2 16h6v5H2z M16 16h6v5h-6z M12 8v4 M5 16v-4h14v4',
flask:'M9 3h6 M10 3v7L4 19q-1 2 2 2h12q3 0 2-2l-6-9V3 M8 15h8',
quiz:'M5 4h14v17H5z M9 3h6v3H9z M8 12l2 2 5-5',
file:'M5 2h9l5 5v15H5z M14 2v6h5 M8 12h8 M8 16h7',
search:'M20 20l-5-5 M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0',
check:'m4 12 5 5L20 6', chart:'M4 20V9 M10 20V4 M16 20v-8 M22 20V7',
logic:'M3 7h5l4 10h9 M3 17h5l4-10h9', clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M12 6v6l4 2',grid:'M3 4h18v16H3z M3 10h18 M10 4v16',
key:'M14 12a5 5 0 1 0-4-4L2 16v5h5v-3h3z',play:'m8 4 12 8-12 8z',
lock:'M5 11h14v10H5z M8 11V7a4 4 0 1 1 8 0v4',
shield:'M12 3 4 6v6c0 5 3.4 8.4 8 9.5 4.6-1.1 8-4.5 8-9.5V6z'};
export function icon(name){return '<svg class="ico" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+(paths[name]||paths.book)+'"/></svg>'}
export const menuGroups=[
['Học tập',[['home','Tổng quan','home'],['outline','Đề cương ôn tập','book'],['theory','Chuyên đề lý thuyết','layers'],['reference','Tra cứu cú pháp','code']]],
['Thực hành',[['lab','SQL Playground','terminal'],['papers','30 đề SQL Server','quiz'],['join','Lab nối bảng','graph'],['exercises','Bài tập truy vấn','list'],['tsql','Lập trình T-SQL','code'],['schema','Sơ đồ dữ liệu','graph'],['simulation','Mô phỏng','flask'],['algebra','Đại số quan hệ','grid'],['normal','Chuẩn hóa','key'],['quiz','Trắc nghiệm & thi thử','quiz']]],
['Tài nguyên',[['library','Thư viện tài liệu','file']]]];


