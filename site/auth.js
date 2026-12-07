import { AUTH_CONFIG } from './auth-config.js';
import { esc, icon } from './ui.js';

let clientPromise = null;
let supabaseClient = null;
let sdkLoaded = null;
let listeners = [];
const jsonCache = new Map();
const signedUrlCache = new Map();

let state = {
  configured: isAuthConfigured(),
  ready: false,
  status: isAuthConfigured() ? 'guest' : 'unconfigured',
  user: null,
  profile: null,
  role: 'guest'
};

export function isAuthConfigured() {
  return Boolean(
    AUTH_CONFIG.supabaseUrl &&
    AUTH_CONFIG.supabaseAnonKey &&
    /^https?:\/\//.test(AUTH_CONFIG.supabaseUrl)
  );
}

export function getAuthState() {
  return state;
}

export function isProtectedRoute(routeId) {
  return AUTH_CONFIG.protectedRoutes.includes(routeId);
}

export function canAccessProtected() {
  if (!state.configured) return true;
  return state.status === 'student' || state.status === 'admin';
}

export function isAdmin() {
  return state.configured && state.status === 'admin';
}

export function clearProtectedCache() {
  jsonCache.clear();
  signedUrlCache.clear();
}

function notify() {
  for (const fn of listeners) {
    try { fn(state); } catch (err) { console.error(err); }
  }
}

export function onAuthChange(fn) {
  listeners.push(fn);
  return () => { listeners = listeners.filter(x => x !== fn); };
}

function loadSupabaseSdk() {
  if (window.supabase?.createClient) return Promise.resolve(window.supabase);
  if (sdkLoaded) return sdkLoaded;
  sdkLoaded = new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'vendor/supabase/supabase.min.js';
    s.onload = () => {
      if (window.supabase?.createClient) resolve(window.supabase);
      else reject(new Error('Không khởi tạo được Supabase SDK cục bộ.'));
    };
    s.onerror = () => reject(new Error('Không tải được vendor/supabase/supabase.min.js'));
    document.head.append(s);
  });
  return sdkLoaded;
}

export async function getSupabaseClient() {
  if (!isAuthConfigured()) return null;
  if (supabaseClient) return supabaseClient;
  if (!clientPromise) {
    clientPromise = loadSupabaseSdk().then(sdk => {
      supabaseClient = sdk.createClient(AUTH_CONFIG.supabaseUrl, AUTH_CONFIG.supabaseAnonKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true
        }
      });
      return supabaseClient;
    }).catch(err => {
      clientPromise = null;
      throw err;
    });
  }
  return clientPromise;
}

async function resolveProfile(client, user) {
  if (!user) {
    clearProtectedCache();
    return {
      configured: true,
      ready: true,
      status: 'guest',
      user: null,
      profile: null,
      role: 'guest'
    };
  }
  const { data, error } = await client
    .from('profiles')
    .select('id,email,full_name,role,is_active,created_at,updated_at')
    .eq('id', user.id)
    .maybeSingle();

  if (error) {
    console.error('Lỗi đọc hồ sơ phân quyền:', error);
  }
  const profile = data || {
    id: user.id,
    email: user.email || '',
    full_name: user.user_metadata?.full_name || user.user_metadata?.name || '',
    role: 'pending',
    is_active: true
  };
  let status = 'pending';
  if (profile.is_active === false) status = 'disabled';
  else if (profile.role === 'admin') status = 'admin';
  else if (profile.role === 'student') status = 'student';

  return {
    configured: true,
    ready: true,
    status,
    user,
    profile,
    role: profile.role || 'pending'
  };
}

export async function refreshProfile() {
  if (!isAuthConfigured()) return state;
  const client = await getSupabaseClient();
  const { data } = await client.auth.getSession();
  const prevStatus = state.status;
  const prevUserId = state.user?.id || null;
  state = await resolveProfile(client, data?.session?.user || null);
  if (prevStatus !== state.status || prevUserId !== (state.user?.id || null)) {
    clearProtectedCache();
  }
  notify();
  return state;
}

let initialized = false;
export async function initAuth() {
  if (initialized) return state;
  initialized = true;
  if (!isAuthConfigured()) {
    state = { configured: false, ready: true, status: 'unconfigured', user: null, profile: null, role: 'guest' };
    notify();
    return state;
  }
  try {
    const client = await getSupabaseClient();
    const { data } = await client.auth.getSession();
    state = await resolveProfile(client, data?.session?.user || null);
    notify();

    client.auth.onAuthStateChange((_event, session) => {
      // Tránh deadlock theo khuyến nghị Supabase: gọi truy vấn sau microtask
      queueMicrotask(async () => {
        const next = await resolveProfile(client, session?.user || null);
        const changed = next.status !== state.status || (next.user?.id || null) !== (state.user?.id || null);
        state = next;
        if (changed) clearProtectedCache();
        notify();
      });
    });
  } catch (err) {
    console.error('Khởi tạo Supabase Auth thất bại:', err);
    state = { configured: true, ready: true, status: 'guest', user: null, profile: null, role: 'guest' };
    notify();
  }
  return state;
}

export async function signInWithGoogle() {
  const client = await getSupabaseClient();
  if (!client) throw new Error('Chưa cấu hình Supabase.');
  const redirectTo = AUTH_CONFIG.redirectTo || (location.origin + location.pathname);
  const { error } = await client.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo }
  });
  if (error) throw error;
}

export async function signInWithPassword(email, password) {
  const client = await getSupabaseClient();
  if (!client) throw new Error('Chưa cấu hình Supabase.');
  const { data, error } = await client.auth.signInWithPassword({ email, password });
  if (error) throw error;
  state = await resolveProfile(client, data.user);
  clearProtectedCache();
  notify();
  return state;
}

export async function signUpWithPassword(email, password, fullName) {
  const client = await getSupabaseClient();
  if (!client) throw new Error('Chưa cấu hình Supabase.');
  const { data, error } = await client.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName || '' },
      emailRedirectTo: AUTH_CONFIG.redirectTo || (location.origin + location.pathname)
    }
  });
  if (error) throw error;
  if (data.session?.user) {
    state = await resolveProfile(client, data.session.user);
    clearProtectedCache();
    notify();
  }
  return data;
}

export async function signOut() {
  const client = await getSupabaseClient();
  clearProtectedCache();
  if (client) await client.auth.signOut();
  state = {
    configured: isAuthConfigured(),
    ready: true,
    status: isAuthConfigured() ? 'guest' : 'unconfigured',
    user: null,
    profile: null,
    role: 'guest'
  };
  notify();
}

export async function loadProtectedJson(storagePath) {
  if (!state.configured) {
    const res = await fetch(storagePath);
    if (!res.ok) throw new Error('Không đọc được học liệu ' + storagePath);
    return res.json();
  }
  if (!canAccessProtected()) {
    throw new Error('Bạn cần quyền học viên để truy cập học liệu này.');
  }
  if (jsonCache.has(storagePath)) return jsonCache.get(storagePath);

  const client = await getSupabaseClient();
  const promise = client.storage
    .from(AUTH_CONFIG.protectedBucket)
    .download(storagePath)
    .then(async ({ data, error }) => {
      if (error) throw new Error('Không tải được học liệu bảo vệ: ' + (error.message || storagePath));
      const text = await data.text();
      return JSON.parse(text);
    })
    .catch(err => {
      jsonCache.delete(storagePath);
      throw err;
    });
  jsonCache.set(storagePath, promise);
  return promise;
}

export async function getProtectedFileUrl(storagePath, { download = false } = {}) {
  if (!state.configured) return storagePath.split('/').map(encodeURIComponent).join('/');
  if (!canAccessProtected()) {
    throw new Error('Bạn cần quyền học viên để mở tài liệu này.');
  }
  const cacheKey = storagePath + (download ? ':dl' : '');
  const cached = signedUrlCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) return cached.url;

  const client = await getSupabaseClient();
  const ttl = AUTH_CONFIG.signedUrlTtlSeconds || 300;
  const options = download ? { download: true } : undefined;
  const { data, error } = await client.storage
    .from(AUTH_CONFIG.protectedBucket)
    .createSignedUrl(storagePath, ttl, options);
  if (error || !data?.signedUrl) {
    throw new Error('Không tạo được liên kết truy cập tài liệu: ' + (error?.message || storagePath));
  }
  signedUrlCache.set(cacheKey, {
    url: data.signedUrl,
    expiresAt: Date.now() + Math.max(30, ttl - 30) * 1000
  });
  return data.signedUrl;
}

export async function listAllProfiles() {
  const client = await getSupabaseClient();
  if (!client || !isAdmin()) throw new Error('Chỉ quản trị viên mới xem được danh sách tài khoản.');
  const { data, error } = await client
    .from('profiles')
    .select('id,email,full_name,role,is_active,created_at,updated_at')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function adminSetUserAccess(targetUserId, newRole, active) {
  const client = await getSupabaseClient();
  if (!client || !isAdmin()) throw new Error('Chỉ quản trị viên mới có quyền thao tác.');
  const { data, error } = await client.rpc('admin_set_user_access', {
    target_user_id: targetUserId,
    new_role: newRole,
    active
  });
  if (error) throw error;
  return data;
}

const roleLabels = {
  unconfigured: 'Chưa bật Auth',
  guest: 'Khách',
  pending: 'Chờ duyệt',
  student: 'Học viên',
  admin: 'Quản trị viên',
  disabled: 'Bị khóa'
};

export function roleLabel(status) {
  return roleLabels[status] || status;
}

let modalRef = null;
export function openAuthModal(defaultTab = 'login') {
  if (!modalRef) return;
  renderAuthModal(defaultTab);
  if (!modalRef.open) modalRef.showModal();
}

export function renderGate(root, { title, description, compact = false } = {}) {
  const st = state.status;
  let heading = title || 'Nội dung dành cho học viên được cấp quyền';
  let body = description || 'Đăng nhập bằng tài khoản học viên để mở 30 đề SQL Server, bài tập Lập trình T-SQL và thư viện 680 trang PDF gốc.';
  let actions = '<button type="button" class="cur-primary" data-auth-open="login">Đăng nhập</button><button type="button" data-auth-open="register">Đăng ký tài khoản</button>';

  if (st === 'pending') {
    heading = 'Tài khoản đang chờ phê duyệt';
    body = 'Tài khoản ' + esc(state.profile?.email || state.user?.email || '') + ' đã đăng ký thành công và đang ở trạng thái chờ quản trị viên duyệt quyền Học viên.';
    actions = '<button type="button" class="cur-primary" data-auth-refresh>Kiểm tra lại quyền</button><button type="button" data-auth-logout>Đăng xuất</button>';
  } else if (st === 'disabled') {
    heading = 'Tài khoản tạm thời bị khóa';
    body = 'Quyền truy cập học liệu bảo vệ của tài khoản ' + esc(state.profile?.email || '') + ' hiện đang bị khóa. Hãy liên hệ quản trị viên học phần.';
    actions = '<button type="button" data-auth-logout>Đăng xuất</button>';
  }

  root.innerHTML =
    '<section class="panel auth-gate' + (compact ? ' auth-gate-compact' : '') + '">' +
      '<div class="auth-gate-icon">' + icon('lock') + '</div>' +
      '<h2>' + esc(heading) + '</h2>' +
      '<p>' + body + '</p>' +
      '<div class="auth-gate-actions">' + actions + '</div>' +
    '</section>';

  root.querySelectorAll('[data-auth-open]').forEach(btn => {
    btn.onclick = () => openAuthModal(btn.dataset.authOpen);
  });
  const refreshBtn = root.querySelector('[data-auth-refresh]');
  if (refreshBtn) {
    refreshBtn.onclick = async () => {
      refreshBtn.disabled = true;
      refreshBtn.textContent = 'Đang kiểm tra…';
      try { await refreshProfile(); } finally {
        if (refreshBtn.isConnected) {
          refreshBtn.disabled = false;
          refreshBtn.textContent = 'Kiểm tra lại quyền';
        }
      }
    };
  }
  const logoutBtn = root.querySelector('[data-auth-logout]');
  if (logoutBtn) logoutBtn.onclick = () => signOut();
}

function updateHeaderButton() {
  const btn = document.querySelector('#auth-btn');
  if (!btn) return;
  if (!state.configured) {
    btn.innerHTML = icon('lock') + '<span>Đăng nhập</span>';
    btn.title = 'Cấu hình Supabase Auth trong site/auth-config.js';
    btn.className = 'auth-btn';
    return;
  }
  if (state.status === 'guest') {
    btn.innerHTML = icon('lock') + '<span>Đăng nhập</span>';
    btn.title = 'Đăng nhập để mở học liệu dành cho học viên';
    btn.className = 'auth-btn';
    return;
  }
  const label = state.profile?.full_name || state.profile?.email || 'Tài khoản';
  const short = label.length > 22 ? label.slice(0, 20) + '…' : label;
  btn.innerHTML =
    icon(state.status === 'admin' ? 'shield' : 'check') +
    '<span>' + esc(short) + '</span>' +
    '<em class="role-badge role-' + esc(state.status) + '">' + esc(roleLabel(state.status)) + '</em>';
  btn.title = (state.profile?.email || '') + ' (' + roleLabel(state.status) + ')';
  btn.className = 'auth-btn auth-btn-signed';
}

function renderAuthModal(activeTab = 'login') {
  if (!modalRef) return;
  const body = modalRef.querySelector('#auth-modal-body');
  if (!body) return;

  if (!state.configured) {
    body.innerHTML =
      '<div class="auth-notice">' +
        '<h3>Chưa kết nối dự án Supabase</h3>' +
        '<p>Hệ thống phân quyền (Google OAuth, Email/Mật khẩu, RLS &amp; Private Storage) đã được tích hợp sẵn trong mã nguồn.</p>' +
        '<p>Để kích hoạt, hãy tạo dự án Supabase miễn phí, chạy <code>supabase/schema.sql</code> và điền <code>supabaseUrl</code>, <code>supabaseAnonKey</code> vào <code>site/auth-config.js</code> theo hướng dẫn trong <strong>SUPABASE_AUTH_SETUP.md</strong>.</p>' +
      '</div>';
    return;
  }

  if (state.user) {
    const email = state.profile?.email || state.user.email || '';
    const name = state.profile?.full_name || '';
    body.innerHTML =
      '<div class="auth-profile">' +
        '<p><strong>' + esc(name || email) + '</strong></p>' +
        (name ? '<p class="auth-muted">' + esc(email) + '</p>' : '') +
        '<p>Trạng thái quyền: <span class="role-badge role-' + esc(state.status) + '">' + esc(roleLabel(state.status)) + '</span></p>' +
        (state.status === 'pending'
          ? '<p class="auth-muted">Tài khoản đang chờ quản trị viên duyệt để mở 30 đề SQL Server, Lập trình T-SQL và thư viện PDF.</p>'
          : state.status === 'disabled'
            ? '<p class="auth-error">Tài khoản hiện đang bị khóa quyền truy cập học liệu bảo vệ.</p>'
            : '<p class="auth-muted">Bạn có toàn quyền truy cập học liệu học viên.</p>') +
        '<div class="auth-gate-actions">' +
          (state.status === 'admin' ? '<a class="cur-primary auth-link-btn" href="#admin" id="auth-go-admin">Mở trang quản trị</a>' : '') +
          '<button type="button" id="auth-modal-refresh">Cập nhật trạng thái</button>' +
          '<button type="button" id="auth-modal-logout">Đăng xuất</button>' +
        '</div>' +
      '</div>';

    body.querySelector('#auth-go-admin')?.addEventListener('click', () => modalRef.close());
    body.querySelector('#auth-modal-refresh').onclick = async () => {
      await refreshProfile();
      renderAuthModal();
    };
    body.querySelector('#auth-modal-logout').onclick = async () => {
      await signOut();
      modalRef.close();
    };
    return;
  }

  const isRegister = activeTab === 'register';
  body.innerHTML =
    '<div class="auth-tabs" role="tablist">' +
      '<button type="button" role="tab" aria-selected="' + (!isRegister) + '" data-tab="login">Đăng nhập</button>' +
      '<button type="button" role="tab" aria-selected="' + isRegister + '" data-tab="register">Đăng ký</button>' +
    '</div>' +
    '<button type="button" class="auth-google" id="auth-google-btn">Tiếp tục với Google</button>' +
    '<div class="auth-divider"><span>hoặc dùng Email</span></div>' +
    '<form id="auth-form" class="auth-form">' +
      (isRegister ? '<label>Họ và tên <input name="fullName" autocomplete="name" placeholder="Nguyễn Văn A" required></label>' : '') +
      '<label>Email <input name="email" type="email" autocomplete="email" placeholder="sinhvien@example.com" required></label>' +
      '<label>Mật khẩu <input name="password" type="password" minlength="6" autocomplete="' + (isRegister ? 'new-password' : 'current-password') + '" placeholder="Tối thiểu 6 ký tự" required></label>' +
      '<p class="auth-msg" id="auth-msg" role="status"></p>' +
      '<button type="submit" class="cur-primary" id="auth-submit">' + (isRegister ? 'Tạo tài khoản' : 'Đăng nhập') + '</button>' +
    '</form>';

  body.querySelectorAll('[data-tab]').forEach(tab => {
    tab.onclick = () => renderAuthModal(tab.dataset.tab);
  });

  const msg = body.querySelector('#auth-msg');
  body.querySelector('#auth-google-btn').onclick = async () => {
    msg.className = 'auth-msg';
    msg.textContent = 'Đang chuyển sang đăng nhập Google…';
    try {
      await signInWithGoogle();
    } catch (err) {
      msg.className = 'auth-msg auth-error';
      msg.textContent = err.message || 'Không thể đăng nhập bằng Google.';
    }
  };

  body.querySelector('#auth-form').onsubmit = async e => {
    e.preventDefault();
    const submitBtn = body.querySelector('#auth-submit');
    const fd = new FormData(e.target);
    const email = String(fd.get('email') || '').trim();
    const password = String(fd.get('password') || '');
    const fullName = String(fd.get('fullName') || '').trim();
    submitBtn.disabled = true;
    msg.className = 'auth-msg';
    msg.textContent = isRegister ? 'Đang tạo tài khoản…' : 'Đang đăng nhập…';
    try {
      if (isRegister) {
        const res = await signUpWithPassword(email, password, fullName);
        if (res.session) {
          modalRef.close();
        } else {
          msg.className = 'auth-msg auth-ok';
          msg.textContent = 'Đăng ký thành công. Hãy xác nhận email (nếu được yêu cầu) rồi đăng nhập và chờ quản trị viên duyệt quyền.';
        }
      } else {
        await signInWithPassword(email, password);
        modalRef.close();
      }
    } catch (err) {
      msg.className = 'auth-msg auth-error';
      msg.textContent = err.message || 'Thao tác không thành công.';
    } finally {
      if (submitBtn.isConnected) submitBtn.disabled = false;
    }
  };
}

export function mountAuthUI() {
  modalRef = document.querySelector('#auth-modal');
  const btn = document.querySelector('#auth-btn');
  if (btn) btn.onclick = () => openAuthModal('login');
  updateHeaderButton();
  onAuthChange(() => {
    updateHeaderButton();
    if (modalRef?.open) renderAuthModal();
  });
}
