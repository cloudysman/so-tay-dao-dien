// Lưu bài làm trên máy bằng IndexedDB. Không gửi gì ra ngoài.
// Kho "kv": hồ sơ, chữ, số đếm, lựa chọn (giữ bản sao trong bộ nhớ để đọc nhanh).
// Kho "anh": tranh vẽ và ảnh chụp, mỗi bản ghi { blob, loai: 've' | 'anh', goc?, cat?, t } (blob, goc cất dạng ArrayBuffer).
// Mốc t của từng ảnh còn được giữ ở kv KHOA_PHIEN_ANH ({ [khoá ảnh]: t }), ghi cùng giao dịch với ảnh, để biết ảnh nào
// vừa đổi mà không phải đọc cả ảnh (nop_ket_qua.js dùng để gửi lại ảnh thu nhỏ khi em sửa tranh).
// Mỗi bé dùng chung máy có một kho riêng (cac_be.js); trong một lần mở app chỉ mở kho của bé đang dùng.
import { maBe, tenKho } from './cac_be.js';

const TEN_DB = tenKho(maBe);
const PHIEN_BAN_DB = 1;
const KHOA_PHIEN_ANH = 'anh.t';
const CHO_GHI_MS = 0; // ghi ở lượt kế tiếp, xem dat()

const bo_nho = new Map();
const khoa_anh = new Set();
const dang_cho = new Map(); // khoá -> hẹn giờ ghi
let ket_noi = null;

// Báo cho giao diện mỗi lần ghi xong ("da-luu"), ghi lỗi ("loi-luu"), tab khác vừa đổi bài ("tab-khac-doi").
export const suKien = new EventTarget();

const moKho = (ten) => new Promise((ok, loi) => {
  const yc = indexedDB.open(ten, PHIEN_BAN_DB);
  yc.onupgradeneeded = () => {
    const db = yc.result;
    if (!db.objectStoreNames.contains('kv')) db.createObjectStore('kv');
    if (!db.objectStoreNames.contains('anh')) db.createObjectStore('anh');
  };
  yc.onsuccess = () => ok(yc.result);
  yc.onerror = () => loi(yc.error);
});

function mo() {
  if (ket_noi) return ket_noi;
  const dang_mo = moKho(TEN_DB).then((db) => {
    // Kết nối bị đóng ngoài ý muốn (Safari trên iPad có lúc đóng khi trang nằm nền): lần sau mở kết nối mới.
    db.onclose = () => { ket_noi = null; };
    db.onversionchange = () => {
      db.close();
      ket_noi = null;
    };
    return db;
  });
  ket_noi = dang_mo;
  dang_mo.catch(() => { if (ket_noi === dang_mo) ket_noi = null; }); // mở hỏng thì lần sau mở lại, không giữ lời hứa đã hỏng
  return dang_mo;
}

// kho: tên một kho (viec nhận kho đó) hoặc mảng tên kho (viec nhận cả giao dịch).
async function giaoDich(kho, che_do, viec, thu_lai = true) {
  const db = await mo();
  try {
    return await new Promise((ok, loi) => {
      const tx = db.transaction(kho, che_do);
      const ket_qua = viec(Array.isArray(kho) ? tx : tx.objectStore(kho));
      tx.oncomplete = () => ok(ket_qua?.result);
      tx.onerror = () => loi(tx.error);
      tx.onabort = () => loi(tx.error);
    });
  } catch (e) {
    // Kết nối đã hỏng ("Connection to Indexed Database server lost"): mở kết nối mới rồi thử lại một lần.
    if (thu_lai && (e?.name === 'InvalidStateError' || e?.name === 'UnknownError')) {
      ket_noi = null;
      return giaoDich(kho, che_do, viec, false);
    }
    throw e;
  }
}

// Nhiều tab cùng mở app (quét mã QR mấy lần là mấy tab): tab nào ghi xong thì báo các tab khác nạp lại phần vừa đổi,
// để tab cũ không hiện bài cũ rồi ghi đè lên bài mới.
const kenh = typeof BroadcastChannel === 'function' ? new BroadcastChannel(TEN_DB) : null;

function baoTabKhac(tin) {
  try {
    kenh?.postMessage(tin);
  } catch {
    // không gửi được thì các tab khác nạp lại khi mở lại trang
  }
}

async function nhanTuTabKhac(tin) {
  if (tin?.loai === 'kv') {
    const gia_tri = await giaoDich('kv', 'readonly', (s) => s.get(tin.khoa));
    if (dang_cho.has(tin.khoa)) return; // tab này đang có thay đổi mới hơn chờ ghi
    if (gia_tri === undefined) bo_nho.delete(tin.khoa);
    else bo_nho.set(tin.khoa, gia_tri);
    if (tin.im) return; // trạng thái nội bộ (xem datIm): không phải bài làm, màn hình không cần vẽ lại
  } else if (tin?.loai === 'anh') {
    if (tin.co) khoa_anh.add(tin.khoa);
    else khoa_anh.delete(tin.khoa);
  } else if (tin?.loai === 'xoa_het') {
    dang_cho.forEach((hen) => clearTimeout(hen));
    dang_cho.clear();
    bo_nho.clear();
    khoa_anh.clear();
  } else {
    return;
  }
  suKien.dispatchEvent(new Event('tab-khac-doi'));
}
kenh?.addEventListener('message', (e) => {
  nhanTuTabKhac(e.data).catch((loi) => console.warn('Không nạp được bài tab khác vừa ghi', loi));
});

// Nạp toàn bộ kho kv và danh sách khoá ảnh vào bộ nhớ: lúc mở app, và lúc trang quay lại từ bộ nhớ đệm
// của trình duyệt (tab khác có thể đã ghi trong lúc đó). Phần tab này đang chờ ghi thì giữ nguyên.
export async function napTatCa() {
  const db = await mo();
  const { kv, anh } = await new Promise((ok, loi) => {
    const tx = db.transaction(['kv', 'anh'], 'readonly');
    const kho_kv = tx.objectStore('kv');
    const yc_khoa = kho_kv.getAllKeys();
    const yc_gia_tri = kho_kv.getAll();
    const yc_anh = tx.objectStore('anh').getAllKeys();
    tx.oncomplete = () => ok({ kv: new Map(yc_khoa.result.map((k, i) => [k, yc_gia_tri.result[i]])), anh: yc_anh.result });
    tx.onerror = () => loi(tx.error);
    tx.onabort = () => loi(tx.error);
  });
  [...bo_nho.keys()].forEach((k) => { if (!kv.has(k) && !dang_cho.has(k)) bo_nho.delete(k); });
  kv.forEach((v, k) => { if (!dang_cho.has(k)) bo_nho.set(k, v); });
  khoa_anh.clear();
  anh.forEach((k) => khoa_anh.add(k));
}

export function lay(khoa, mac_dinh = undefined) {
  return bo_nho.has(khoa) ? bo_nho.get(khoa) : mac_dinh;
}

function ghi(khoa) {
  dang_cho.delete(khoa);
  const co = bo_nho.has(khoa);
  const gia_tri = bo_nho.get(khoa);
  return giaoDich('kv', 'readwrite', (s) => (co ? s.put(gia_tri, khoa) : s.delete(khoa)))
    .then(() => {
      suKien.dispatchEvent(new Event('da-luu'));
      baoTabKhac({ loai: 'kv', khoa });
    })
    .catch((e) => {
      console.warn('Không ghi được', khoa, e);
      suKien.dispatchEvent(new Event('loi-luu'));
    });
}

// Đặt giá trị rồi ghi xuống đĩa ngay ở lượt kế tiếp (nhiều lần đổi trong cùng một lượt chỉ ghi một lần).
// Không hẹn ghi sau vài trăm ms: WebKit (lõi Safari) không lưu giao dịch mở lúc trang đang rời đi (pagehide), nên
// em gõ xong đóng tab ngay thì chữ đang chờ ghi sẽ mất.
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

// Ghi ngay một trạng thái nội bộ của app (không phải bài làm của em, ví dụ các ảnh thu nhỏ đã gửi cho thầy): không hiện
// "Đã lưu", không báo bài đã đổi; các tab khác chỉ nạp lại giá trị. Trả về true nếu ghi xong.
export async function datIm(khoa, gia_tri) {
  if (gia_tri === undefined) bo_nho.delete(khoa);
  else bo_nho.set(khoa, gia_tri);
  try {
    await giaoDich('kv', 'readwrite', (s) => (gia_tri === undefined ? s.delete(khoa) : s.put(gia_tri, khoa)));
  } catch (e) {
    console.warn('Không ghi được', khoa, e);
    return false;
  }
  baoTabKhac({ loai: 'kv', khoa, im: true });
  return true;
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

// Mốc của bản ảnh đang có trên máy (lúc em lưu), 0 nếu chưa biết (ảnh lưu từ bản app cũ).
export function phienAnh(khoa) {
  return Number(bo_nho.get(KHOA_PHIEN_ANH)?.[khoa]) || 0;
}

// Ghi (gia_tri là bản ghi) hoặc xoá (gia_tri undefined) một ảnh, cùng mốc của nó trong KHOA_PHIEN_ANH, trong một giao dịch.
// Mốc trong bộ nhớ đổi trước khi ghi để hai lần lưu ảnh liền nhau không làm mất mốc của nhau; ghi hỏng thì trả lại mốc cũ.
async function ghiAnh(khoa, gia_tri) {
  const moc_cu = bo_nho.get(KHOA_PHIEN_ANH)?.[khoa];
  const doiMoc = (moc) => {
    const p = { ...(bo_nho.get(KHOA_PHIEN_ANH) || {}) };
    if (moc) p[khoa] = moc;
    else delete p[khoa];
    bo_nho.set(KHOA_PHIEN_ANH, p);
  };
  doiMoc(gia_tri?.t);
  try {
    await giaoDich(['anh', 'kv'], 'readwrite', (tx) => {
      if (gia_tri === undefined) tx.objectStore('anh').delete(khoa);
      else tx.objectStore('anh').put(gia_tri, khoa);
      tx.objectStore('kv').put(bo_nho.get(KHOA_PHIEN_ANH), KHOA_PHIEN_ANH);
    });
  } catch (e) {
    doiMoc(moc_cu);
    throw e;
  }
  baoTabKhac({ loai: 'kv', khoa: KHOA_PHIEN_ANH, im: true });
}

// Safari ở chế độ riêng tư (và trang mở bằng trình duyệt riêng của vài app) không cho cất Blob vào IndexedDB
// ("Error preparing Blob/File data to be stored"), nên tranh vẽ, ảnh chụp không lưu được. Vì vậy ảnh được cất dạng
// ArrayBuffer kèm kiểu tệp; lúc đọc thì dựng lại Blob, các màn hình vẫn dùng ban_ghi.blob, ban_ghi.goc như cũ.
// Bản ghi do bản cũ cất (còn là Blob) vẫn đọc được.
async function catBlob(ban_ghi) {
  const ra = {};
  for (const [k, v] of Object.entries(ban_ghi)) ra[k] = v instanceof Blob ? { du_lieu: await v.arrayBuffer(), kieu: v.type } : v;
  return ra;
}

function dungBlob(ban_ghi) {
  if (!ban_ghi) return ban_ghi;
  const ra = {};
  for (const [k, v] of Object.entries(ban_ghi)) ra[k] = v?.du_lieu instanceof ArrayBuffer ? new Blob([v.du_lieu], { type: v.kieu }) : v;
  return ra;
}

export async function layAnh(khoa) {
  if (!khoa_anh.has(khoa)) return undefined;
  return dungBlob(await giaoDich('anh', 'readonly', (s) => s.get(khoa)));
}

// Lưu, xoá một ảnh. Trả về true nếu xong; lỗi (máy hết chỗ, trình duyệt chặn) thì báo "loi-luu" và trả về false,
// để màn hình không kẹt (bảng vẽ vẫn đóng được) và em thấy lời báo.
export async function datAnh(khoa, ban_ghi) {
  try {
    if (!ban_ghi.blob) throw new Error('Không có ảnh');
    const gia_tri = await catBlob({ ...ban_ghi, t: Date.now() }); // chuyển xong mới mở giao dịch: giao dịch không chờ việc khác
    await ghiAnh(khoa, gia_tri);
  } catch (e) {
    console.warn('Không lưu được ảnh', khoa, e);
    suKien.dispatchEvent(new Event('loi-luu'));
    return false;
  }
  khoa_anh.add(khoa);
  suKien.dispatchEvent(new Event('da-luu'));
  baoTabKhac({ loai: 'anh', khoa, co: true });
  return true;
}

export async function xoaAnh(khoa) {
  try {
    await ghiAnh(khoa, undefined);
  } catch (e) {
    console.warn('Không xoá được ảnh', khoa, e);
    suKien.dispatchEvent(new Event('loi-luu'));
    return false;
  }
  khoa_anh.delete(khoa);
  suKien.dispatchEvent(new Event('da-luu'));
  baoTabKhac({ loai: 'anh', khoa, co: false });
  return true;
}

// Xoá mọi thứ có khoá bắt đầu bằng dau, ảnh trước rồi tới chữ. false: còn thứ chưa xoá được.
export async function xoaNhanh(dau) {
  let duoc = true;
  for (const khoa of [...khoa_anh].filter((k) => k.startsWith(dau))) duoc = (await xoaAnh(khoa)) && duoc;
  await Promise.all([...bo_nho.keys()].filter((k) => k.startsWith(dau)).map((khoa) => datNgay(khoa, undefined)));
  return duoc;
}

// Xoá toàn bộ bài làm (cả hồ sơ) trên máy này.
export async function xoaHet() {
  dang_cho.forEach((h) => clearTimeout(h));
  dang_cho.clear();
  await giaoDich('kv', 'readwrite', (s) => s.clear());
  await giaoDich('anh', 'readwrite', (s) => s.clear());
  bo_nho.clear();
  khoa_anh.clear();
  baoTabKhac({ loai: 'xoa_het' });
}

// Ghi sẵn vài giá trị vào kho của bé vừa thêm, trước khi mở app cho bé ấy.
export async function ghiKhoKhac(ma, cap) {
  const db = await moKho(tenKho(ma));
  await new Promise((ok, loi) => {
    const tx = db.transaction('kv', 'readwrite');
    Object.entries(cap).forEach(([khoa, gia_tri]) => tx.objectStore('kv').put(gia_tri, khoa));
    tx.oncomplete = ok;
    tx.onabort = () => loi(tx.error);
  });
  db.close();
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
