// Khoá buổi: buổi chưa mở thì trang chủ hiện thẻ "Sắp mở", địa chỉ một hoạt động của buổi đó hiện màn "Buổi N chưa mở"
// (screens/chua_mo.js). Bài làm của buổi đang khoá vẫn giữ trên máy và vẫn gửi cho thầy.
//   Máy đã bật Nộp kết quả cho thầy: mở các buổi thầy mở ở Sổ lớp (lần gần nhất máy chủ trả lời, KHOA_BUOI_THAY),
//     cộng các buổi người lớn mở tạm trên máy lúc máy chưa hỏi được thầy (mất mạng); hỏi được thầy thì bỏ phần mở tạm.
//   Máy chưa bật: theo người lớn mở, khoá ở mục bố mẹ, thầy; chưa chỉnh lần nào thì theo lần gần nhất máy hỏi được thầy
//     (máy từng bật rồi tắt); không có nữa thì chỉ buổi 1.
// Hoạt động thầy mở: trong giờ học thầy bấm Mở hoạt động tiếp theo ở Sổ lớp, máy của các em nhận số thứ tự hoạt động đã mở
// tới (denTram, sự kiện 'den-doi'). Thầy gửi góp ý của AI về máy này thì có sự kiện 'goi-y' (màn Trợ lý AI đọc ở KHOA_GOI_Y).
// Hỏi máy chủ khi máy đã bật, có màn đang theo dõi (trang chủ, màn "chưa mở", bản đồ buổi 2, màn chờ phim thử), app đang hiện trên
// màn hình và có người chạm máy trong 15 phút gần đây: hỏi ngay rồi 20 giây một lần, hai lần hỏi cách nhau ít nhất 5 giây.
// Có màn chờ thầy mở hoạt động, thêm phim thử thì 5 giây một lần, và máy để yên tới 30 phút vẫn hỏi, vì em đang nghe thầy giảng. Quá lúc đó thì
// thôi hỏi; chạm lại hoặc bật lại màn hình thì hỏi ngay.
import { lay, datNgay, datIm, suKien } from './db.js';
import { caiDatNop, hoiBuoiMo, suKienNop, DIA_CHI_CU, KHOA_BUOI_THAY, KHOA_DEN_THAY, KHOA_GOI_Y } from './nop_ket_qua.js';

export const MO_MAC_DINH = [1];
const KHOA_MAY = 'mo_buoi.may'; // máy chưa bật nộp: các buổi người lớn mở
const KHOA_TAM = 'mo_buoi.tam'; // máy đang bật nộp: các buổi người lớn mở tạm khi chưa hỏi được thầy
// [hai lần hỏi cách nhau, máy để yên quá chừng này thì thôi hỏi] (ms)
const NHIP_BUOI = [20 * 1000, 15 * 60 * 1000];
const NHIP_HOAT_DONG = [5 * 1000, 30 * 60 * 1000];
const CACH_IT_NHAT = 5 * 1000;

// Báo 'doi' mỗi khi các buổi đang mở trên máy này đổi (app.js vẽ lại trang chủ, màn "chưa mở"), 'den-doi' (detail: { so, den })
// khi thầy mở tới hoạt động khác của buổi so, 'goi-y' khi máy vừa nhận góp ý mới của AI.
export const suKienBuoi = new EventTarget();

const ds = (v) => (Array.isArray(v) ? v.filter((x) => Number.isInteger(x)) : null);
const xep = (tap) => [...tap].sort((a, b) => a - b);

export const theoThay = () => !!caiDatNop();
// Máy chưa vào lớp thì không biết thầy đã mở buổi nào: màn khoá buổi có thêm nút tới màn Vào lớp của thầy (#/vao-lop).
export const nenVaoLop = () => !caiDatNop() && !DIA_CHI_CU;
export const buoiThay = () => new Set(ds(lay(KHOA_BUOI_THAY)) ?? MO_MAC_DINH);
export const buoiTam = () => new Set(ds(lay(KHOA_TAM)) ?? []);

export function buoiMo() {
  if (caiDatNop()) return new Set([...buoiThay(), ...buoiTam()]);
  return new Set(ds(lay(KHOA_MAY)) ?? ds(lay(KHOA_BUOI_THAY)) ?? MO_MAC_DINH);
}

export const daMo = (so) => buoiMo().has(Number(so));

// Thầy đã mở tới hoạt động thứ mấy của buổi so: số nguyên từ 0 (0 là đầu buổi). null: thầy chưa mở từng hoạt động ở buổi này,
// hoặc máy chưa vào lớp.
const denThay = () => (caiDatNop() && lay(KHOA_DEN_THAY)) || {};
export const denTram = (so) => denThay()[so] ?? null;

// Hoạt động thầy vừa mở thêm trong lúc app đang mở, tức là em đang trong giờ học; 0: không có. Mở app đã thấy thầy mở tới đó, hoặc thầy
// mở một lượt nhiều hoạt động (để các em làm ở nhà) thì không tính.
const vua_mo = {};
export const vuaMo = (so) => vua_mo[so] || 0;

let da_hoi = false; // đã hỏi được thầy trong lần mở app này
let da_bao_den = {};
function kiemDen() {
  const [cu, moi] = [da_bao_den, denThay()];
  da_bao_den = moi;
  for (const so of new Set([...Object.keys(cu), ...Object.keys(moi)])) {
    if (cu[so] === moi[so]) continue;
    vua_mo[so] = da_hoi && moi[so] - cu[so] === 1 ? moi[so] : 0;
    suKienBuoi.dispatchEvent(new CustomEvent('den-doi', { detail: { so: Number(so), den: moi[so] ?? null } }));
  }
}

const lucGoiY = () => lay(KHOA_GOI_Y)?.luc ?? 0;
let da_bao_goi_y = 0;
function kiemGoiY() {
  if (lucGoiY() === da_bao_goi_y) return;
  da_bao_goi_y = lucGoiY();
  suKienBuoi.dispatchEvent(new Event('goi-y'));
}

let da_bao = '';
function kiemDoi() {
  kiemDen();
  kiemGoiY();
  const moi = JSON.stringify(xep(buoiMo()));
  if (moi === da_bao) return;
  da_bao = moi;
  suKienBuoi.dispatchEvent(new Event('doi'));
}

// Người lớn mở hoặc khoá một buổi ở mục bố mẹ, thầy. Máy đang bật nộp thì chỉ mở tạm (hoặc bỏ mở tạm) buổi thầy chưa mở.
export function datBuoi(so, mo) {
  if (caiDatNop()) {
    const tam = buoiTam();
    if (mo) tam.add(so);
    else tam.delete(so);
    datNgay(KHOA_TAM, tam.size ? xep(tam) : undefined);
  } else {
    const tap = buoiMo();
    if (mo) tap.add(so);
    else tap.delete(so);
    datNgay(KHOA_MAY, xep(tap));
  }
  kiemDoi();
}

let so_man = 0; // số màn đang theo dõi
let so_man_cho = 0; // trong đó: số màn đang chờ thầy
let hen = null;
let dang_hoi = false;
let luc_hoi = 0;
let luc_cham = Date.now();
let dang_nghi = false; // thôi hỏi vì máy để yên quá lâu

// Hỏi máy chủ một lần; hỏi được thì bỏ phần mở tạm. Trả về true nếu hỏi được.
async function hoiMayChu() {
  dang_hoi = true;
  luc_hoi = Date.now();
  let mo = null;
  try {
    mo = await hoiBuoiMo();
    if (mo && lay(KHOA_TAM) !== undefined) await datIm(KHOA_TAM, undefined);
  } finally {
    dang_hoi = false;
  }
  kiemDoi();
  da_hoi = da_hoi || !!mo;
  return !!mo;
}

const nhip = () => (so_man_cho ? NHIP_HOAT_DONG : NHIP_BUOI);

async function hoi() {
  clearTimeout(hen);
  hen = null;
  if (!so_man || !caiDatNop() || document.visibilityState !== 'visible' || dang_hoi) return;
  if (Date.now() - luc_cham > nhip()[1]) {
    dang_nghi = true;
    return;
  }
  const con = CACH_IT_NHAT - (Date.now() - luc_hoi);
  if (con > 0) {
    hen = setTimeout(hoi, con);
    return;
  }
  await hoiMayChu();
  if (so_man && !hen) hen = setTimeout(hoi, nhip()[0]);
}

function theoDoi(cho_hoat_dong) {
  so_man += 1;
  so_man_cho += cho_hoat_dong;
  hoi();
  let da_dung = false;
  return () => {
    if (da_dung) return;
    da_dung = true;
    so_man -= 1;
    so_man_cho -= cho_hoat_dong;
    if (!so_man) {
      clearTimeout(hen);
      hen = null;
    }
  };
}

// Gọi lúc dựng màn, trả về hàm dừng để gọi khi rời màn. theoDoiBuoi: màn cần biết buổi vừa mở, vừa khoá (trang chủ, màn "chưa
// mở", bản đồ đã mở hết). theoDoiDen: màn chờ thầy mở hoạt động tiếp theo hoặc thêm phim thử.
export const theoDoiBuoi = () => theoDoi(0);
export const theoDoiDen = () => theoDoi(1);

// Nút "Hỏi lại thầy ngay" ở mục bố mẹ, thầy. Trả về true nếu hỏi được thầy.
export async function hoiNgay() {
  if (!caiDatNop()) return false;
  const con = CACH_IT_NHAT - (Date.now() - luc_hoi);
  if (con > 0) await new Promise((ok) => { setTimeout(ok, con); });
  if (dang_hoi || !caiDatNop()) return false;
  return hoiMayChu();
}

// Gọi một lần lúc mở app (sau khi nạp xong bài làm).
export function khoiDongBuoi() {
  da_bao = JSON.stringify(xep(buoiMo()));
  da_bao_den = denThay();
  da_bao_goi_y = lucGoiY();
  const cham = () => {
    luc_cham = Date.now();
    if (dang_nghi) {
      dang_nghi = false;
      hoi();
    }
  };
  document.addEventListener('pointerdown', cham, { capture: true, passive: true });
  document.addEventListener('keydown', cham, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    luc_cham = Date.now(); // bật lại màn hình, mở lại app cũng là có người dùng máy
    dang_nghi = false;
    hoi();
  });
  // Bật, tắt nộp kết quả, thầy xoá máy này: nguồn của các buổi mở đổi theo.
  suKienNop.addEventListener('doi', () => {
    kiemDoi();
    if (so_man && !hen && !dang_hoi) hoi();
  });
  suKien.addEventListener('tab-khac-doi', kiemDoi);
}
