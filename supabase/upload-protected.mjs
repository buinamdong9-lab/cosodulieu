#!/usr/bin/env node
/**
 * Upload toàn bộ học liệu cần bảo vệ lên Supabase Private Storage (bucket: protected-content).
 *
 * Cách chạy (PowerShell):
 *   $env:SUPABASE_URL = "https://<PROJECT_REF>.supabase.co"
 *   $env:SUPABASE_SERVICE_ROLE_KEY = "<service_role_key>"
 *   node supabase/upload-protected.mjs
 *
 * Sau khi kiểm tra upload thành công và đã điền site/auth-config.js, chạy kèm --clean-public
 * để gỡ bản sao công khai khỏi thư mục site/ (tránh lộ file qua Vercel CDN):
 *   node supabase/upload-protected.mjs --clean-public
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const siteDir = path.join(rootDir, 'site');

const SUPABASE_URL = (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const BUCKET = process.env.SUPABASE_PROTECTED_BUCKET || 'protected-content';
const cleanPublic = process.argv.includes('--clean-public');

const PROTECTED_FILES = [
  { storagePath: 'pdf/Dohuong_1.DoHuong_DeCuongChiTiet_CSDL_75_2026_QS.pdf', sources: ['site/pdf/Dohuong_1.DoHuong_DeCuongChiTiet_CSDL_75_2026_QS.pdf', 'Dohuong_1.DoHuong_DeCuongChiTiet_CSDL_75_2026_QS.pdf'], contentType: 'application/pdf' },
  { storagePath: 'pdf/Baigiang1_2_ER_MohinhQuanhe.pdf', sources: ['site/pdf/Baigiang1_2_ER_MohinhQuanhe.pdf', 'Baigiang1_2_ER_MohinhQuanhe.pdf'], contentType: 'application/pdf' },
  { storagePath: 'pdf/Baigiang2_Daisoquanhe.pdf', sources: ['site/pdf/Baigiang2_Daisoquanhe.pdf', 'Baigiang2_Daisoquanhe.pdf'], contentType: 'application/pdf' },
  { storagePath: 'pdf/Baigiang3_LythuyetthietkeCSDL.pdf', sources: ['site/pdf/Baigiang3_LythuyetthietkeCSDL.pdf', 'Baigiang3_LythuyetthietkeCSDL.pdf'], contentType: 'application/pdf' },
  { storagePath: 'pdf/Baigiang4_NgonnguSQL.pdf', sources: ['site/pdf/Baigiang4_NgonnguSQL.pdf', 'Baigiang4_NgonnguSQL.pdf'], contentType: 'application/pdf' },
  { storagePath: 'pdf/Baigiang5_LaptrinhTSQL.pdf', sources: ['site/pdf/Baigiang5_LaptrinhTSQL.pdf', 'Baigiang5_LaptrinhTSQL.pdf'], contentType: 'application/pdf' },
  { storagePath: 'pdf/Chuong4_1_HequantriSQLServer.pdf', sources: ['site/pdf/Chuong4_1_HequantriSQLServer.pdf', 'Chuong4_1_HequantriSQLServer.pdf'], contentType: 'application/pdf' },
  { storagePath: 'data/gv-exams.json', sources: ['site/data/gv-exams.json'], contentType: 'application/json' },
  { storagePath: 'data/30-de-giao-vien.md', sources: ['site/data/30-de-giao-vien.md'], contentType: 'text/markdown; charset=utf-8' },
  { storagePath: 'data/gv-detai.sql', sources: ['site/data/gv-detai.sql'], contentType: 'text/plain; charset=utf-8' },
  { storagePath: 'data/programming.json', sources: ['site/data/programming.json'], contentType: 'application/json' },
  { storagePath: 'data/function-trigger-practice.sql', sources: ['site/data/function-trigger-practice.sql'], contentType: 'text/plain; charset=utf-8' },
  { storagePath: 'data/pages.json', sources: ['site/data/pages.json'], contentType: 'application/json' }
];

if (!SUPABASE_URL || !SERVICE_KEY) {
  console.error('Thiếu biến môi trường SUPABASE_URL hoặc SUPABASE_SERVICE_ROLE_KEY.');
  console.error('Ví dụ PowerShell:');
  console.error('  $env:SUPABASE_URL = "https://<PROJECT_REF>.supabase.co"');
  console.error('  $env:SUPABASE_SERVICE_ROLE_KEY = "<service_role_key>"');
  console.error('  node supabase/upload-protected.mjs');
  process.exit(1);
}

async function resolveSource(item) {
  for (const rel of item.sources) {
    const abs = path.join(rootDir, rel);
    try {
      await fs.access(abs);
      return abs;
    } catch {
      // try next fallback
    }
  }
  throw new Error(`Không tìm thấy tệp nguồn cho ${item.storagePath}`);
}

async function uploadFile(item) {
  const srcPath = await resolveSource(item);
  const body = await fs.readFile(srcPath);
  const encodedPath = item.storagePath.split('/').map(encodeURIComponent).join('/');
  const endpoint = `${SUPABASE_URL}/storage/v1/object/${encodeURIComponent(BUCKET)}/${encodedPath}`;

  const headers = {
    apikey: SERVICE_KEY,
    'content-type': item.contentType,
    'x-upsert': 'true'
  };
  if (!SERVICE_KEY.startsWith('sb_secret_')) {
    headers.authorization = `Bearer ${SERVICE_KEY}`;
  }

  const res = await fetch(endpoint, {
    method: 'POST',
    headers,
    body
  });

  if (!res.ok) {
    const detail = await res.text();
    throw new Error(`Upload thất bại ${item.storagePath} (HTTP ${res.status}): ${detail}`);
  }
  const mb = (body.length / (1024 * 1024)).toFixed(2);
  console.log(`[OK] ${item.storagePath} (${mb} MB)`);
}

async function removePublicCopies() {
  console.log('\nĐang gỡ bản sao công khai khỏi thư mục site/...');
  for (const item of PROTECTED_FILES) {
    const publicTarget = path.join(siteDir, item.storagePath);
    try {
      await fs.unlink(publicTarget);
      console.log(`[REMOVED] site/${item.storagePath}`);
    } catch (err) {
      if (err.code !== 'ENOENT') throw err;
    }
  }
}

async function main() {
  console.log(`Uploading ${PROTECTED_FILES.length} protected assets to ${SUPABASE_URL} (bucket: ${BUCKET})...`);
  for (const item of PROTECTED_FILES) {
    await uploadFile(item);
  }
  if (cleanPublic) {
    await removePublicCopies();
  }
  console.log('\nHoàn tất!');
}

main().catch(err => {
  console.error(err.message || err);
  process.exit(1);
});
