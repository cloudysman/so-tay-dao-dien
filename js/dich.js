// Chuyển ngữ. App viết bằng tiếng Việt; bản tiếng Anh lấy chính câu tiếng Việt làm khoá, tra trong tu_dien_en.js (buổi 3: tu_dien_en_b3.js).
// Mọi chữ dựng bằng h() (ui.js) được đổi sẵn. Chữ gán thẳng (textContent), vẽ lên canvas, đọc thành tiếng thì nơi gọi
// bọc dich(). Chữ của em (biệt danh, câu em viết) đi qua cuaEm() để giữ nguyên.
//
// Câu có chỗ trống ghi {} trong khoá. Trong câu tiếng Anh:
//   {1}               phần thứ nhất, đổi tiếp nếu bảng có
//   {=1}              phần thứ nhất, giữ nguyên (tên, chữ của em)
//   {1|frame|frames}  từ số ít hay số nhiều, tuỳ số ở phần thứ nhất là 1 hay số khác
// Câu chưa có trong bảng thì giữ tiếng Việt và được ghi lại ở cauSot() cho bài kiểm thử.

const KHOA = 'so_tay_ngon_ngu';
const CO_DAU = /[À-ÖØ-öø-ỹ]/;
const CHO_TRONG = /\{(=?)(\d)(?:\|([^|}]*)\|([^}]*))?\}/g;

let bang = null; // Map câu tiếng Việt → câu tiếng Anh; null: đang dùng tiếng Việt
let cac_mau = []; // câu có chỗ trống: [RegExp, câu tiếng Anh], câu nhiều chữ đứng trước
const da_tra = new Map();
const con_sot = new Set();

export const ngonNgu = () => (bang ? 'en' : 'vi');
export const cauSot = () => [...con_sot];

// Ngôn ngữ ghi trong link (?en, ?vi) đứng trước lựa chọn máy đã nhớ.
export function ngonNguDaChon() {
  const link = new URLSearchParams(location.search);
  const theo_link = ['en', 'vi'].find((nn) => link.has(nn));
  try {
    if (theo_link) localStorage.setItem(KHOA, theo_link);
    return theo_link || localStorage.getItem(KHOA) || 'vi';
  } catch (e) {
    return theo_link || 'vi'; // trình duyệt chặn lưu trữ
  }
}

// Đổi ngôn ngữ của máy này: mở lại app ở đúng màn đang xem. Địa chỉ luôn ghi rõ ngôn ngữ, để khi thêm app vào màn hình
// chính của iPad (kho lưu tách riêng) thì app mở lên vẫn đúng ngôn ngữ.
export function doiNgonNgu(nn) {
  location.assign(`${location.pathname}?${nn}${location.hash}`);
}

const thoat = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// cac_bang: các bảng { câu tiếng Việt: câu tiếng Anh }, bảng sau đứng trước bảng trước.
export function datBang(...cac_bang) {
  bang = new Map();
  for (const b of cac_bang) for (const [vi, en] of Object.entries(b)) bang.set(vi.trim(), en.trim());
  const soChu = (vi) => vi.replace(/\{\}/g, '').length;
  cac_mau = [...bang].filter(([vi]) => vi.includes('{}')).sort(([a], [b]) => soChu(b) - soChu(a))
    .map(([vi, en]) => [new RegExp(`^${vi.split('{}').map(thoat).join('([\\s\\S]*?)')}$`), en]);
  da_tra.clear();
}

// Không tải được bảng thì app chạy tiếp bằng tiếng Việt.
export async function napTiengAnh() {
  try {
    const [chung, b3] = await Promise.all([import('./tu_dien_en.js'), import('./tu_dien_en_b3.js')]);
    datBang(chung.TU_DIEN_EN, b3.TU_DIEN_EN_B3);
  } catch (e) {
    console.warn('Không tải được bảng tiếng Anh', e);
  }
}

function dienChoTrong(en, phan) {
  return en.replace(CHO_TRONG, (_, giu, so, mot, nhieu) => {
    const chu = phan[so];
    if (mot !== undefined) return /^\D*1\D*$/.test(chu) ? mot : nhieu;
    return giu ? chu : dich(chu);
  });
}

function tra(chu) {
  if (bang.has(chu)) return bang.get(chu);
  for (const [mau, en] of cac_mau) {
    const phan = chu.match(mau);
    if (phan) return dienChoTrong(en, phan);
  }
  return null;
}

export function dich(chu) {
  if (!bang || typeof chu !== 'string') return chu;
  if (da_tra.has(chu)) return da_tra.get(chu);
  const gon = chu.trim();
  const en = gon ? tra(gon) : null;
  if (en === null && CO_DAU.test(gon)) con_sot.add(gon);
  const kq = en === null ? chu : chu.replace(gon, () => en);
  da_tra.set(chu, kq);
  return kq;
}

export const cuaEm = (chu) => document.createTextNode(String(chu ?? ''));

// Điều em viết sau chữ "muốn". Tiếng Anh: sau "wants", một việc thì thêm "to" ("to fly a kite"), một thứ thì không ("a puppy").
const LA_VAT = /^(an?|the|some|his|her|their|my|more|another|no|\d+)\s/i;
export const dieuMuon = (muon) => (ngonNgu() !== 'en' || !muon || LA_VAT.test(muon) ? muon : `to ${muon.replace(/^to\s+/i, '')}`);
