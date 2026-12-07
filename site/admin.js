import {
  adminSetUserAccess,
  getAuthState,
  isAdmin,
  isAuthConfigured,
  listAllProfiles,
  openAuthModal,
  roleLabel
} from './auth.js';
import { esc } from './ui.js';

function formatDate(iso) {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleString('vi-VN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return iso;
  }
}

function effectiveStatus(row) {
  return row.is_active === false ? 'disabled' : (row.role || 'pending');
}

export async function renderAdmin(_route, root) {
  if (!isAuthConfigured()) {
    root.innerHTML =
      '<header class="pagehead"><h1>Quản trị phân quyền</h1><p>Chưa kết nối dự án Supabase.</p></header>' +
      '<section class="panel cur-topic"><p>Hãy hoàn tất cấu hình trong <code>site/auth-config.js</code> theo hướng dẫn tại <strong>SUPABASE_AUTH_SETUP.md</strong> để kích hoạt quản trị người dùng.</p></section>';
    return;
  }

  if (!isAdmin()) {
    const st = getAuthState().status;
    root.innerHTML =
      '<header class="pagehead"><h1>Quản trị phân quyền</h1><p>Khu vực giới hạn cho quản trị viên học phần.</p></header>' +
      '<section class="panel auth-gate">' +
        '<h2>Không có quyền truy cập</h2>' +
        '<p>' + (st === 'guest'
          ? 'Bạn cần đăng nhập bằng tài khoản quản trị viên (Admin).'
          : 'Tài khoản hiện tại không có vai trò Quản trị viên.') + '</p>' +
        (st === 'guest' ? '<div class="auth-gate-actions"><button type="button" class="cur-primary" id="admin-login-btn">Đăng nhập</button></div>' : '') +
      '</section>';
    const loginBtn = root.querySelector('#admin-login-btn');
    if (loginBtn) loginBtn.onclick = () => openAuthModal('login');
    return;
  }

  root.innerHTML =
    '<header class="pagehead"><h1>Quản trị phân quyền</h1><p>Duyệt tài khoản sinh viên mới, gán vai trò và khóa/mở quyền truy cập học liệu bảo vệ.</p></header>' +
    '<div class="admin-stats" id="admin-stats"></div>' +
    '<section class="panel cur-topic admin-toolbar">' +
      '<label>Tìm theo email / tên <input type="search" id="admin-search" placeholder="Nhập email hoặc họ tên…"></label>' +
      '<label>Lọc trạng thái <select id="admin-filter">' +
        '<option value="all">Tất cả</option>' +
        '<option value="pending">Chờ duyệt</option>' +
        '<option value="student">Học viên</option>' +
        '<option value="admin">Quản trị viên</option>' +
        '<option value="disabled">Bị khóa</option>' +
      '</select></label>' +
      '<button type="button" id="admin-refresh">Tải lại</button>' +
    '</section>' +
    '<p class="auth-msg" id="admin-status" role="status"></p>' +
    '<section class="panel admin-table-wrap" id="admin-list"><p class="admin-empty">Đang tải danh sách người dùng…</p></section>';

  const statsEl = root.querySelector('#admin-stats');
  const searchEl = root.querySelector('#admin-search');
  const filterEl = root.querySelector('#admin-filter');
  const statusEl = root.querySelector('#admin-status');
  const listEl = root.querySelector('#admin-list');
  const currentUserId = getAuthState().user?.id;

  let rows = [];

  function renderStats() {
    const counts = { total: rows.length, pending: 0, student: 0, admin: 0, disabled: 0 };
    for (const r of rows) counts[effectiveStatus(r)] = (counts[effectiveStatus(r)] || 0) + 1;
    statsEl.innerHTML = [
      ['Tổng tài khoản', counts.total, ''],
      ['Chờ duyệt', counts.pending, 'pending'],
      ['Học viên', counts.student, 'student'],
      ['Quản trị viên', counts.admin, 'admin'],
      ['Bị khóa', counts.disabled, 'disabled']
    ].map(([label, value, cls]) =>
      '<div class="panel admin-stat"><strong class="' + (cls ? 'stat-' + cls : '') + '">' + value + '</strong><small>' + label + '</small></div>'
    ).join('');
  }

  function renderTable() {
    const q = searchEl.value.trim().toLowerCase();
    const f = filterEl.value;
    const filtered = rows.filter(r => {
      if (f !== 'all' && effectiveStatus(r) !== f) return false;
      if (q && !(r.email + ' ' + (r.full_name || '')).toLowerCase().includes(q)) return false;
      return true;
    });

    if (!filtered.length) {
      listEl.innerHTML = '<p class="admin-empty">Không có tài khoản nào khớp bộ lọc.</p>';
      return;
    }

    listEl.innerHTML =
      '<div class="lab-scroll"><table class="admin-table"><thead><tr>' +
        '<th>Tài khoản</th><th>Trạng thái</th><th>Ngày tạo</th><th>Thao tác phân quyền</th>' +
      '</tr></thead><tbody>' +
      filtered.map(r => {
        const st = effectiveStatus(r);
        const selfTag = r.id === currentUserId ? ' <span class="admin-self">(Bạn)</span>' : '';
        return '<tr data-uid="' + esc(r.id) + '">' +
          '<td><strong>' + esc(r.full_name || 'Chưa đặt tên') + '</strong>' + selfTag + '<small class="admin-email">' + esc(r.email) + '</small></td>' +
          '<td><span class="role-badge role-' + esc(st) + '">' + esc(roleLabel(st)) + '</span></td>' +
          '<td>' + esc(formatDate(r.created_at)) + '</td>' +
          '<td class="admin-actions">' +
            (st === 'pending' ? '<button type="button" class="cur-primary" data-approve="' + esc(r.id) + '">Duyệt học viên</button>' : '') +
            '<select aria-label="Vai trò của ' + esc(r.email) + '" data-role-select="' + esc(r.id) + '">' +
              '<option value="pending"' + (r.role === 'pending' ? ' selected' : '') + '>Chờ duyệt</option>' +
              '<option value="student"' + (r.role === 'student' ? ' selected' : '') + '>Học viên</option>' +
              '<option value="admin"' + (r.role === 'admin' ? ' selected' : '') + '>Quản trị viên</option>' +
            '</select>' +
            '<button type="button" data-save-role="' + esc(r.id) + '">Lưu vai trò</button>' +
            '<button type="button" class="' + (r.is_active ? 'admin-danger' : '') + '" data-toggle-active="' + esc(r.id) + '">' + (r.is_active ? 'Khóa' : 'Mở khóa') + '</button>' +
          '</td>' +
        '</tr>';
      }).join('') +
      '</tbody></table></div>';

    listEl.querySelectorAll('[data-approve]').forEach(btn => {
      btn.onclick = () => mutate(btn.dataset.approve, 'student', true, 'Đã duyệt tài khoản thành Học viên.');
    });
    listEl.querySelectorAll('[data-save-role]').forEach(btn => {
      btn.onclick = () => {
        const uid = btn.dataset.saveRole;
        const row = rows.find(x => x.id === uid);
        const sel = listEl.querySelector('[data-role-select="' + uid + '"]');
        mutate(uid, sel.value, row.is_active, 'Đã cập nhật vai trò.');
      };
    });
    listEl.querySelectorAll('[data-toggle-active]').forEach(btn => {
      btn.onclick = () => {
        const uid = btn.dataset.toggleActive;
        const row = rows.find(x => x.id === uid);
        mutate(uid, row.role, !row.is_active, row.is_active ? 'Đã khóa tài khoản.' : 'Đã mở khóa tài khoản.');
      };
    });
  }

  async function mutate(uid, newRole, active, okText) {
    statusEl.className = 'auth-msg';
    statusEl.textContent = 'Đang cập nhật phân quyền…';
    try {
      const updated = await adminSetUserAccess(uid, newRole, active);
      rows = rows.map(r => (r.id === uid ? { ...r, ...updated } : r));
      renderStats();
      renderTable();
      statusEl.className = 'auth-msg auth-ok';
      statusEl.textContent = okText;
    } catch (err) {
      statusEl.className = 'auth-msg auth-error';
      statusEl.textContent = err.message || 'Không thể cập nhật quyền.';
    }
  }

  async function load() {
    statusEl.className = 'auth-msg';
    statusEl.textContent = '';
    try {
      rows = await listAllProfiles();
      renderStats();
      renderTable();
    } catch (err) {
      listEl.innerHTML = '<p class="admin-empty auth-error">' + esc(err.message || 'Không tải được danh sách người dùng.') + '</p>';
    }
  }

  searchEl.oninput = renderTable;
  filterEl.onchange = renderTable;
  root.querySelector('#admin-refresh').onclick = load;
  await load();
}
