// Phim 4 khung của buổi 2: ghép 4 khung tranh của em thành phim, chiếu trong rạp (rap.js). Phim có thẻ mở đầu, 4 khung
// (phóng và lia nhẹ, câu của em ở dưới, cánh đào bay; khung "Ôi không!" nảy theo nhịp tim, khung cuối có pháo hoa), thẻ kết.
import { veBieuTuong } from './ui.js';
import { dich } from './dich.js';
import { itChuyenDong } from './hieu_ung.js';
import { moRap, hopTron, catDong, phuDe, roPhuDe, TIEU_DE, NUT_CHU } from './rap.js';
import { gia, kep, ra } from './san_khau.js';

const W = 1280;
const H = 960;
const MO_DAU = 3.2;
const MOI_KHUNG = 4.6;
const KET = 3.4;
const KEM = '#FFF7E8';
const THAN = '#102A43';
const CAM = '#FF7A21';
const NHIP_TIM = [1, 1.95, 2.9, 3.85]; // giây trong khung "Ôi không!": tim đập, tranh nảy nhẹ theo
const MAU_PHAO = ['#FFD166', '#EF476F', '#2EC4B6', '#FF9A52'];

// anh: Blob trong máy, hoặc đường dẫn tới tranh có sẵn (chuyện của Pai ở buổi 3).
async function napAnh(anh) {
  if (!anh) return null;
  const url = typeof anh === 'string' ? anh : URL.createObjectURL(anh);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    return img;
  } catch {
    return null;
  } finally {
    if (url !== anh) URL.revokeObjectURL(url);
  }
}

function veNhanVat(ctx, img, x, y, cao) {
  if (!img) return;
  const r = cao / img.naturalHeight;
  ctx.drawImage(img, x - (img.naturalWidth * r) / 2, y - cao, img.naturalWidth * r, cao);
}

// Cánh hoa đào rơi nghiêng qua khung hình; cùng t thì vẽ cùng một hình.
function veCanhDao(ctx, t, so = 16) {
  if (itChuyenDong()) return;
  for (let i = 0; i < so; i += 1) {
    const p = (gia(i) + t * (0.07 + gia(i + 40) * 0.05)) % 1;
    const x = ((gia(i + 80) * 1.3 - 0.1 + p * 0.22) % 1.1) * W;
    ctx.save();
    ctx.translate(x + Math.sin(t * 1.4 + i) * 26, p * (H + 80) - 40);
    ctx.rotate(t * (0.6 + gia(i + 9)) + i);
    ctx.fillStyle = i % 3 ? 'rgba(248, 150, 180, 0.85)' : 'rgba(255, 214, 226, 0.9)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 13, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// Pháo hoa ở khung cuối: bốn bông nở lần lượt quanh mép trên.
function vePhaoHoa(ctx, t) {
  if (itChuyenDong()) return;
  [[0.16, 0.2, 0.5], [0.84, 0.18, 1.2], [0.32, 0.12, 2.1], [0.7, 0.26, 2.9]].forEach(([x, y, luc], j) => {
    const p = kep((t - luc) / 1.5);
    if (p <= 0 || p >= 1) return;
    ctx.globalAlpha = (1 - p) ** 0.7;
    ctx.fillStyle = MAU_PHAO[j];
    for (let i = 0; i < 26; i += 1) {
      const goc = (i / 26) * Math.PI * 2;
      const r = (i % 2 ? 150 : 96) * ra(p);
      ctx.beginPath();
      ctx.arc(x * W + Math.cos(goc) * r, y * H + Math.sin(goc) * r + 60 * p * p, 7 * (1 - p * 0.6), 0, Math.PI * 2);
      ctx.fill();
    }
  });
  ctx.globalAlpha = 1;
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

function veKhung(ctx, tl, { k, i, img, cau_ngoai }) {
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
    ctx.fillText(dich('Khung này chưa có tranh'), W / 2, H / 2 + 50);
  }
  veCanhDao(ctx, tl + i * MOI_KHUNG);
  if (i === 3) vePhaoHoa(ctx, tl);
  // nhãn chặng ở góc trên: biểu tượng và tên chặng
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
  if (!cau_ngoai) phuDe(ctx, [0, 0, W, H], { cau: k.cau, nen: k.nen, chu: k.chu, ro: roPhuDe(tl, MOI_KHUNG) });
}

// khung: [{ ten, nen, nhat, chu, icon, anh, cau, hoi_hop }]; anh: xem napAnh; cau: câu của em.
// ke: chế độ Em kể, hết mỗi khung phim đứng chờ em kể xong. ten_tep, tieu_de_tep: tên tệp và tên hộp lưu; trang của thầy ghi tên từng bé.
// chu_ket: dòng ghi phim nào ở thẻ kết.
// cho: chờ thêm việc này rồi phim mới chạy (màn nhung của buổi 3). rap: các tuỳ chọn khác của moRap (khi_ghi, nut_them, khi_het, khi_thoat).
// Gọi ngay trong lúc em bấm nút để tiếng chạy được. Trả về bộ điều khiển của moRap.
export function moPhim({ biet_danh, khung: cac_khung, ke = false, nhan = 'Chiếu phim 4 khung', ten_tep = 'phim-4-khung-buoi-2', tieu_de_tep = 'Phim 4 khung của em', chu_ket = 'Phim 4 khung, buổi 2', cho, ...rap }) {
  const khung = cac_khung.map((k) => ({ ...k, ten: dich(k.ten) }));
  const anh = [];
  const hinh = {};
  const nap = Promise.all([
    cho,
    ...khung.map((k, i) => napAnh(k.anh).then((im) => { anh[i] = im; })),
    ...Object.entries({ pai: 'pai_vui_chao', mai: 'mai_cuoi_tit', pai_ket: 'pai_cuoi_lon', mai_ket: 'mai_mim_cuoi' }).map(([k, ten]) => {
      const im = new Image();
      im.src = `img/${ten}.png`;
      return im.decode().then(() => { hinh[k] = im; }).catch(() => {});
    }),
  ]);
  return moRap({
    ...rap, nhan, rong: W, cao: H, nap, ke, ten_tep, tieu_de_tep,
    doan: [
      {
        dai: MO_DAU, tu_qua: true, tieng: [[0, 'may_chieu']],
        ve: (ctx, tl) => theChu(ctx, tl, {
          tren: { chu: dich('Phim của đạo diễn'), co: 64, y: 300, mau: THAN, phong: NUT_CHU },
          duoi: { chu: biet_danh, co: 128, y: 440, mau: CAM, phong: TIEU_DE },
          trai: [hinh.pai, 300, H - 30, 400], phai: [hinh.mai, W - 300, H - 30, 360],
        }),
      },
      ...khung.map((k, i) => ({
        dai: MOI_KHUNG, cau: k.cau, nhac: k.hoi_hop ? 0.4 : 1, tieng: k.hoi_hop ? NHIP_TIM.map((s) => [s, 'tim_dap']) : i === 3 ? [[0.5, 'vut'], [1.2, 'vut'], [2.1, 'vui']] : [],
        ve: (ctx, tl, tuy) => veKhung(ctx, tl, { k, i, img: anh[i], ...tuy }),
      })),
      {
        dai: KET, tu_qua: true, nhac: 0.25, tieng: [[0.4, 'vo_tay']],
        ve: (ctx, tl) => theChu(ctx, tl, {
          tren: { chu: dich('Hết'), co: 180, y: 320, mau: THAN, phong: TIEU_DE },
          duoi: { chu: dich(chu_ket), co: 64, y: 470, mau: CAM, phong: NUT_CHU },
          trai: [hinh.pai_ket, 290, H - 30, 380], phai: [hinh.mai_ket, W - 290, H - 30, 360],
        }),
      },
    ],
  });
}
