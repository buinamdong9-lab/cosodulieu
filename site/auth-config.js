// Cấu hình công khai Supabase cho Database Study Hub.
// Điền supabaseUrl và supabaseAnonKey từ Supabase Dashboard -> Project Settings -> API.
// Hai giá trị này an toàn ở phía trình duyệt vì toàn bộ phân quyền nằm trong PostgreSQL RLS.
// Xem hướng dẫn chi tiết tại SUPABASE_AUTH_SETUP.md.
export const AUTH_CONFIG = {
  supabaseUrl: 'https://bzktpkqhlmzmhjdbrqhz.supabase.co',
  supabaseAnonKey: 'sb_publishable_ahyv3OD3aLTS--WndldxCQ_fuUDC62T',
  protectedBucket: 'protected-content',
  signedUrlTtlSeconds: 300,
  protectedRoutes: ['papers', 'tsql', 'library'],
  redirectTo: ''
};
