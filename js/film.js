// Phim nháp buổi 2: ghép 4 khung tranh của em thành phim, chiếu trong rạp (rap.js). Phim có thẻ mở đầu, 4 khung (phóng và
// lia nhẹ, từ nối và câu của em ở dưới, khung Cao trào nảy theo nhịp tim), thẻ kết.
import { veBieuTuong } from './ui.js';
import { itChuyenDong } from './hieu_ung.js';
import { moRap, hopTron, catDong, phuDe, roPhuDe, TIEU_DE, NUT_CHU } from './rap.js';

const W = 1280;
const H = 960;
const MO_DAU = 3.2;
const MOI_KHUNG = 4.6;
const KET = 3.4;
const KEM = '#FFF7E8';
const THAN = '#102A43';
const CAM = '#FF7A21';
const NHIP_TIM = [1, 1.95, 2.9, 3.85]; // giây trong khung Cao trào: tim đập, tranh nảy nhẹ theo

async function napAnh(blob) {
  if (!blob) return null;
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    return img;
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(url);
  }
}

function veNhanVat(ctx, img, x, y, cao) {
  if (!img) return;
  const r = cao / img.naturalHeight;
  ctx.drawImage(img, x - (img.naturalWidth * r) / 2, y - cao, img.naturalWidth * r, cao);
}

// Thẻ chữ mở đầu, thẻ kết: hai dòng chữ hiện dần, Pai và Mai đứng hai bên.
function theChu(ctx, tl, { tren, duoi, trai, phai }) {
  ctx.fillStyle = KEM;
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.globalAlpha = Math.min(1, tl / 0.6);
  for (const { chu, co, y, mau, phong } of [tren, duoi]) {
    ctx.fillStyle = mau;
    ctx.font = `${co}px ${phong}`;
    ctx.fillText(catDong(ctx, chu, W - 160, 1)[0] || '', W / 2, y);
  }
  ctx.globalAlpha = 1;
  veNhanVat(ctx, ...trai);
  veNhanVat(ctx, ...phai);
}

function veKhung(ctx, tl, { k, i, img }) {
  ctx.fillStyle = THAN;
  ctx.fillRect(0, 0, W, H);
  if (img) {
    const p = Math.min(1.2, tl / MOI_KHUNG);
    const dong = itChuyenDong() ? 0 : 1;
    const dap = k.hoi_hop ? NHIP_TIM.reduce((m, s) => (tl < s ? m : m + 0.045 * Math.exp(-7 * (tl - s))), 0) : 0;
    const zoom = 1 + dong * (0.12 * (i % 2 === 0 ? p : 1.2 - p) + dap);
    const tl_anh = Math.max(W / img.naturalWidth, H / img.naturalHeight) * zoom;
    const w = img.naturalWidth * tl_anh;
    const hh = img.naturalHeight * tl_anh;
    const lia_x = dong * (i % 2 === 0 ? 1 : -1) * 0.025 * W * (p - 0.5);
    const lia_y = dong * -0.02 * H * (p - 0.5);
    ctx.drawImage(img, (W - w) / 2 + lia_x, (H - hh) / 2 + lia_y, w, hh);
  } else {
    ctx.fillStyle = k.nhat || KEM;
    ctx.fillRect(0, 0, W, H);
    ctx.setLineDash([22, 16]);
    ctx.strokeStyle = '#C9B48F';
    ctx.lineWidth = 6;
    hopTron(ctx, 90, 90, W - 180, H - 180, 40);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = THAN;
    ctx.font = `88px ${TIEU_DE}`;
    ctx.fillText(k.ten, W / 2, H / 2 - 50);
    ctx.fillStyle = '#5B6B7C';
    ctx.font = `48px ${NUT_CHU}`;
    ctx.fillText('Khung này chưa có tranh', W / 2, H / 2 + 50);
  }
  // nhãn phần ở góc trên: biểu tượng và tên phần
  ctx.font = `40px ${NUT_CHU}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const co_bt = k.icon ? 44 : 0;
  const rong_nhan = ctx.measureText(k.ten).width + 56 + (co_bt ? co_bt + 10 : 0);
  ctx.fillStyle = k.nen;
  hopTron(ctx, 36, 36, rong_nhan, 72, 36);
  ctx.fill();
  if (co_bt) veBieuTuong(ctx, k.icon, 58, 50, co_bt, k.chu);
  ctx.fillStyle = k.chu;
  ctx.fillText(k.ten, 64 + (co_bt ? co_bt + 10 : 0), 73);
  phuDe(ctx, [0, 0, W, H], { cau: k.cau, noi: k.noi, nen: k.nen, chu: k.chu, ro: roPhuDe(tl, MOI_KHUNG) });
}

// khung: [{ ten, nen, nhat, chu, icon, anh: Blob?, noi, cau, hoi_hop }]; noi: từ nối (nhưng, thế là...), cau: câu của em.
// ke: chế độ Em kể, hết mỗi khung phim đứng chờ em kể xong. Gọi ngay trong lúc em bấm nút để tiếng chạy được.
export function moPhim({ biet_danh, khung, ke = false, khi_xem_het }) {
  const anh = [];
  const hinh = {};
  const nap = Promise.all([
    ...khung.map((k, i) => napAnh(k.anh).then((im) => { anh[i] = im; })),
    ...Object.entries({ pai: 'pai_vui_chao', mai: 'mai_cuoi_tit', pai_ket: 'pai_cuoi_lon', mai_ket: 'mai_mim_cuoi' }).map(([k, ten]) => {
      const im = new Image();
      im.src = `img/${ten}.png`;
      return im.decode().then(() => { hinh[k] = im; }).catch(() => {});
    }),
  ]);
  moRap({
    nhan: 'Chiếu phim nháp', rong: W, cao: H, nap, ke, khi_xem_het,
    ten_tep: 'phim-nhap-buoi-2', tieu_de_tep: 'Phim nháp của em',
    doan: [
      {
        dai: MO_DAU, tu_qua: true, tieng: [[0, 'may_chieu']],
        ve: (ctx, tl) => theChu(ctx, tl, {
          tren: { chu: 'Phim của đạo diễn', co: 64, y: 300, mau: THAN, phong: NUT_CHU },
          duoi: { chu: biet_danh, co: 128, y: 440, mau: CAM, phong: TIEU_DE },
          trai: [hinh.pai, 300, H - 30, 400], phai: [hinh.mai, W - 300, H - 30, 360],
        }),
      },
      ...khung.map((k, i) => ({
        dai: MOI_KHUNG, nhac: k.hoi_hop ? 0.4 : 1, tieng: k.hoi_hop ? NHIP_TIM.map((s) => [s, 'tim_dap']) : [],
        ve: (ctx, tl) => veKhung(ctx, tl, { k, i, img: anh[i] }),
      })),
      {
        dai: KET, tu_qua: true, nhac: 0.25, tieng: [[0.4, 'vo_tay']],
        ve: (ctx, tl) => theChu(ctx, tl, {
          tren: { chu: 'Hết', co: 180, y: 320, mau: THAN, phong: TIEU_DE },
          duoi: { chu: 'Phim nháp buổi 2', co: 64, y: 470, mau: CAM, phong: NUT_CHU },
          trai: [hinh.pai_ket, 290, H - 30, 380], phai: [hinh.mai_ket, W - 290, H - 30, 360],
        }),
      },
    ],
  });
}
