// Ảnh kỷ niệm: đoàn tàu của em chạy trong khung tranh Tết, để gia đình giữ. Lưu được bản có tên em hoặc bản không ghi tên để trình chiếu; ảnh
// hiện ra cho em xem trước rồi mới lưu. Tranh em vẽ có thể có tên thật, chữ ký, nên bản không ghi tên có nút thay bằng tranh mẫu.
import { VE_B3 } from '../../noi_dung_b3.js';
import { lay } from '../../db.js';
import { hopLuuTep, ngayHomNay, thongBao, xacNhan } from '../../ui.js';
import { dich } from '../../dich.js';
import { tenGach } from '../../export.js';
import { tranhToa } from '../../buoi3.js';
import { CHU, TI_LE_TOA, hinh, veToa } from './ve_toa.js';

const [W, H] = [1600, 900];
const RAY = 778; // chỗ bánh xe chạm ray trong tranh ky_niem
const [TRAI, PHAI] = [66, 96]; // lề hai bên đoàn tàu
const [RONG_DAU, SAT] = [664 / 600, 0.985]; // bề rộng đầu tàu, khoảng cách hai toa so với bề rộng một toa

// Vẽ cả tấm; ten rỗng thì không ghi tên em; mau: tranh em vẽ đổi thành tranh có sẵn.
async function veKyNiem(tau, ten, mau) {
  const c = document.createElement('canvas');
  [c.width, c.height] = [W, H];
  const ctx = c.getContext('2d');
  const nen = await hinh('ky_niem');
  if (nen) ctx.drawImage(nen, 0, 0, W, H);
  const n = tau.toa.length;
  const r = Math.min(300, (W - TRAI - PHAI) / (RONG_DAU + n * SAT));
  const trai = (W - TRAI - PHAI - r * (RONG_DAU + n * SAT)) / 2 + TRAI;
  for (let i = n - 1; i >= 0; i -= 1) await veToa(ctx, tau, i, trai + r * (RONG_DAU + i * SAT) - r * 0.015, RAY, r, mau);
  const [dau, banh] = [await hinh('dau_tau'), await Promise.all([0, 1, 2].map((i) => hinh(`banh_dau_${i}`)))];
  const [rong_dau, cao] = [r * RONG_DAU, r * TI_LE_TOA];
  if (dau) ctx.drawImage(dau, trai, RAY - cao, rong_dau, cao);
  [[0.3097, 0.8842], [0.5511, 0.8846], [0.7934, 0.8841]].forEach(([x, y], i) => {
    if (!banh[i]) return;
    const w = 0.183 * rong_dau;
    ctx.drawImage(banh[i], trai + x * rong_dau - w / 2, RAY - cao + y * cao - w / 2, w, w);
  });
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#7A2E12';
  ctx.font = `54px ${CHU}`;
  const tieu_de = dich(ten ? VE_B3.ky_niem(ten) : VE_B3.ky_niem_khong_ten);
  let co = 54;
  while (ctx.measureText(tieu_de).width > 590 && co > 26) { co -= 2; ctx.font = `${co}px ${CHU}`; }
  ctx.fillText(tieu_de, W * 0.502, H * 0.125);
  ctx.font = `30px ${CHU}`;
  ctx.fillStyle = '#FFF3D1';
  ctx.fillText(`${dich(VE_B3.ky_niem_loi)} · ${ngayHomNay()}`, W / 2, H * 0.29);
  return new Promise((ok) => { c.toBlob(ok, 'image/png'); });
}

export async function luuKyNiem(tau) {
  const biet_danh = String(lay('ho_so')?.biet_danh || '').trim();
  const co_ten = !!biet_danh && await xacNhan({ tieu_de: VE_B3.hoi_ten, loi: VE_B3.hoi_ten_loi, dong_y: VE_B3.co_ten, thoi: VE_B3.khong_ten, hinh: 'pai_vui_chao' });
  veRoiXem(tau, co_ten ? biet_danh : '');
}

async function veRoiXem(tau, ten, mau = false) {
  thongBao(VE_B3.dang_ve);
  const blob = await veKyNiem(tau, ten, mau);
  if (!blob) {
    thongBao(VE_B3.loi_ve, { ms: 4000 });
    return;
  }
  document.querySelectorAll('.thong-bao').forEach((x) => x.remove());
  const co_tranh_rieng = tau.toa.some((t) => { const canh = tranhToa(tau, t); return canh?.khoa || canh?.nguoi.some((x) => x.khoa); });
  hopLuuTep({
    tieu_de: VE_B3.luu_ten, tep: new File([blob], `doan-tau${ten ? `-${tenGach(ten)}` : ''}.png`, { type: 'image/png' }), xem_truoc: 'anh',
    ...(!ten && co_tranh_rieng && { nhac: mau ? '' : VE_B3.nhin_ky, khac: { ten: mau ? VE_B3.lay_tranh : VE_B3.thay_tranh, on: () => veRoiXem(tau, ten, !mau) } }),
  });
}
