// Vẽ toa tàu lên canvas, cho ảnh kỷ niệm (ky_niem.js) và ảnh bài làm (export.js). Trên màn hình thì toa dựng bằng thẻ HTML ở tau.js.
import { CHANG } from '../../noi_dung_b2.js';
import { dich } from '../../dich.js';
import { catChu, napBlob, napHinh } from '../../export.js';
import { nguoiMau, tranhMau, tranhToa } from '../../buoi3.js';
import { duongB3 } from './khung_b3.js';
import { SAC_TROI, mauToa } from './tau.js';

export const TI_LE_TOA = 546 / 600; // tranh toa và đầu tàu cùng chiều cao này
export const CHU = '"Nunito Black", system-ui, sans-serif';
const CUA = [0.13, 0.218, 0.74, 0.458]; // cửa sổ: trái, trên, rộng, cao theo tỉ lệ của toa
const [RONG_CUA, CAO_CUA] = [660, 447]; // px, cỡ ảnh riêng của một cửa sổ

export const hinh = (ten) => napHinh(duongB3(ten));

// Ảnh phủ kín một ô, cắt bớt mép.
function phu(ctx, img, [x, y, w, cao]) {
  const k = Math.max(w / img.naturalWidth, cao / img.naturalHeight);
  const [sw, sh] = [w / k, cao / k];
  ctx.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) / 2, sw, sh, x, y, w, cao);
}

// Cảnh trong cửa sổ của một toa, vẽ vào ô o = [x, y, rộng, cao]. mau: chỉ dùng tranh có sẵn, không có tranh em vẽ.
async function veCua(ctx, tau, t, o, mau) {
  const [x, y, w, cao] = o;
  const canh = mau ? tranhMau(t, nguoiMau(tau, t)) : tranhToa(tau, t);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, cao);
  ctx.clip();
  ctx.fillStyle = '#23406B';
  ctx.fillRect(x, y, w, cao);
  const nen = canh && await (canh.khoa ? napBlob(canh.khoa) : hinh(canh.hinh));
  if (nen) phu(ctx, nen, o);
  if (canh && SAC_TROI[canh.luc]) {
    ctx.fillStyle = SAC_TROI[canh.luc];
    ctx.fillRect(x, y, w, cao);
  }
  const nguoi = (canh?.nguoi || []).slice(0, 4);
  for (const [i, n] of nguoi.entries()) {
    const img = await (n.khoa ? napBlob(n.khoa) : n.hinh ? hinh(n.hinh) : null);
    if (!img) continue;
    const c = cao * 0.8;
    const r = Math.min((img.naturalWidth / img.naturalHeight) * c, (w / nguoi.length) * 1.05);
    ctx.drawImage(img, x + (w * (i + 0.5)) / nguoi.length - r / 2, y + cao - (r * img.naturalHeight) / img.naturalWidth, r, (r * img.naturalHeight) / img.naturalWidth);
  }
  ctx.restore();
}

// Toa thứ i (đếm từ 0): x là mép trái, ray là chỗ bánh xe chạm ray, r là bề rộng một toa.
export async function veToa(ctx, tau, i, x, ray, r, mau = false) {
  const t = tau.toa[i];
  const cao = r * TI_LE_TOA;
  const y = ray - cao;
  await veCua(ctx, tau, t, [x + CUA[0] * r, y + CUA[1] * cao, CUA[2] * r, CUA[3] * cao], mau);
  const [than, banh] = [await hinh(`toa_${mauToa(t)}`), await hinh('banh_toa')];
  if (than) ctx.drawImage(than, x, y, r, cao);
  if (banh) [0.147, 0.655].forEach((trai) => ctx.drawImage(banh, x + trai * r, y + 0.785 * cao, 0.192 * r, (0.192 * r * banh.naturalHeight) / banh.naturalWidth));
  // nhãn trên nóc: số toa và tên chặng
  ctx.font = `${Math.round(r * 0.085)}px ${CHU}`;
  const chu = catChu(ctx, `${i + 1}. ${dich(CHANG[t.chang].ten)}`, r * 0.8);
  const rong = ctx.measureText(chu).width + r * 0.12;
  ctx.fillStyle = CHANG[t.chang].nen;
  ctx.strokeStyle = '#102A43';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect ? ctx.roundRect(x + (r - rong) / 2, y - r * 0.05, rong, r * 0.14, r * 0.07) : ctx.rect(x + (r - rong) / 2, y - r * 0.05, rong, r * 0.14);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#102A43';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(chu, x + r / 2, y + r * 0.022);
}

// Ảnh riêng của cảnh trong cửa sổ một toa.
export async function anhCuaSo(tau, t) {
  const c = document.createElement('canvas');
  [c.width, c.height] = [RONG_CUA, CAO_CUA];
  await veCua(c.getContext('2d'), tau, t, [0, 0, RONG_CUA, CAO_CUA]);
  return napHinh(c.toDataURL('image/jpeg', 0.9));
}
