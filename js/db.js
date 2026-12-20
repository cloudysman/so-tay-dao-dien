// Lưu bài làm trên máy bằng IndexedDB. Không gửi gì ra ngoài.
// Kho "kv": hồ sơ, chữ, số đếm, lựa chọn (giữ bản sao trong bộ nhớ để đọc nhanh).
// Kho "anh": tranh vẽ và ảnh chụp dạng Blob, mỗi bản ghi { blob, loai: 've' | 'anh', goc?, cat?, t }.

const TEN_DB = 'so_tay_dao_dien';
const PHIEN_BAN_DB = 1;
const CHO_GHI_MS = 400;

const bo_nho = new Map();
const khoa_anh = new Set();
const dang_cho = new Map(); // khoá -> hẹn giờ ghi
let ket_noi = null;

// Báo cho giao diện mỗi lần ghi xong ("da-luu") hoặc ghi lỗi ("loi-luu").
export const suKien = new EventTarget();

function mo() {
  if (ket_noi) return ket_noi;
  ket_noi = new Promise((ok, loi) => {
    const yc = indexedDB.open(TEN_DB, PHIEN_BAN_DB);
    yc.onupgradeneeded = () => {
      const db = yc.result;
      if (!db.objectStoreNames.contains('kv')) db.createObjectStore('kv');
      if (!db.objectStoreNames.contains('anh')) db.createObjectStore('anh');
    };
    yc.onsuccess = () => ok(yc.result);
    yc.onerror = () => loi(yc.error);
  });
  return ket_noi;
}

async function giaoDich(kho, che_do, viec) {
  const db = await mo();
  return new Promise((ok, loi) => {
    const tx = db.transaction(kho, che_do);
    const ket_qua = viec(tx.objectStore(kho));
    tx.oncomplete = () => ok(ket_qua?.result);
    tx.onerror = () => loi(tx.error);
    tx.onabort = () => loi(tx.error);
  });
}

// Nạp toàn bộ kho kv và danh sách khoá ảnh vào bộ nhớ lúc mở app.
export async function napTatCa() {
  const db = await mo();
  await new Promise((ok, loi) => {
    const tx = db.transaction(['kv', 'anh'], 'readonly');
    const kv = tx.objectStore('kv');
    const yc_khoa = kv.getAllKeys();
    const yc_gia_tri = kv.getAll();
    const yc_anh = tx.objectStore('anh').getAllKeys();
    tx.oncomplete = () => {
      yc_khoa.result.forEach((k, i) => bo_nho.set(k, yc_gia_tri.result[i]));
      yc_anh.result.forEach((k) => khoa_anh.add(k));
      ok();
    };
    tx.onerror = () => loi(tx.error);
  });
}

export function lay(khoa, mac_dinh = undefined) {
  return bo_nho.has(khoa) ? bo_nho.get(khoa) : mac_dinh;
}

function ghi(khoa) {
  dang_cho.delete(khoa);
  const co = bo_nho.has(khoa);
  const gia_tri = bo_nho.get(khoa);
  return giaoDich('kv', 'readwrite', (s) => (co ? s.put(gia_tri, khoa) : s.delete(khoa)))
    .then(() => suKien.dispatchEvent(new Event('da-luu')))
    .catch((e) => {
      console.warn('Không ghi được', khoa, e);
      suKien.dispatchEvent(new Event('loi-luu'));
    });
}

// Đặt giá trị; ghi xuống đĩa sau một chút (gõ liên tục chỉ ghi một lần).
export function dat(khoa, gia_tri) {
  if (gia_tri === undefined || gia_tri === '' || gia_tri === null) bo_nho.delete(khoa);
  else bo_nho.set(khoa, gia_tri);
  clearTimeout(dang_cho.get(khoa));
  dang_cho.set(khoa, setTimeout(() => ghi(khoa), CHO_GHI_MS));
}

export function datNgay(khoa, gia_tri) {
  dat(khoa, gia_tri);
  clearTimeout(dang_cho.get(khoa));
  return ghi(khoa);
}

// Ghi ngay mọi thứ đang chờ (khi rời trang hoặc chuyển app).
export function ghiHet() {
  return Promise.all([...dang_cho.keys()].map((k) => {
    clearTimeout(dang_cho.get(k));
    return ghi(k);
  }));
}

export function coAnh(khoa) {
  return khoa_anh.has(khoa);
}

export function layAnh(khoa) {
  if (!khoa_anh.has(khoa)) return Promise.resolve(undefined);
  return giaoDich('anh', 'readonly', (s) => s.get(khoa));
}

export async function datAnh(khoa, ban_ghi) {
  await giaoDich('anh', 'readwrite', (s) => s.put({ ...ban_ghi, t: Date.now() }, khoa));
  khoa_anh.add(khoa);
  suKien.dispatchEvent(new Event('da-luu'));
}

export async function xoaAnh(khoa) {
  await giaoDich('anh', 'readwrite', (s) => s.delete(khoa));
  khoa_anh.delete(khoa);
  suKien.dispatchEvent(new Event('da-luu'));
}

// Xoá toàn bộ bài làm (cả hồ sơ) trên máy này.
export async function xoaHet() {
  dang_cho.forEach((h) => clearTimeout(h));
  dang_cho.clear();
  await giaoDich('kv', 'readwrite', (s) => s.clear());
  await giaoDich('anh', 'readwrite', (s) => s.clear());
  bo_nho.clear();
  khoa_anh.clear();
}

// Xin trình duyệt giữ dữ liệu lâu dài (không tự xoá khi máy thiếu chỗ).
export async function xinLuuBen() {
  try {
    if (!navigator.storage?.persist) return false;
    if (await navigator.storage.persisted()) return true;
    return await navigator.storage.persist();
  } catch {
    return false;
  }
}

export async function thongTinLuu() {
  const ket_qua = { ben: null, dung: null };
  try {
    if (navigator.storage?.persisted) ket_qua.ben = await navigator.storage.persisted();
    if (navigator.storage?.estimate) ket_qua.dung = (await navigator.storage.estimate()).usage ?? null;
  } catch {
    // trình duyệt cũ không có các hàm này
  }
  return ket_qua;
}
