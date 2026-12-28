// Rạp của lớp (buổi 2): chiếu bốn thẻ tranh theo thứ tự em xếp, Pai và Mai ngồi xem. Góc màn ảnh có khuôn mặt cho biết
// cậu bé đang vui hay buồn ở thẻ đó. Dùng ở hoạt động Xếp lại câu chuyện và Màn hình lớp của thầy.
import { moRap, hopTron, phuDe, roPhuDe, TIEU_DE, NUT_CHU } from './rap.js';
import { itChuyenDong } from './hieu_ung.js';
import { dich } from './dich.js';
import { kep, doan, em, bat, noi } from './san_khau.js';

const [W, H] = [1280, 720];
const MAN = [256, 103, 764, 428]; // màn ảnh trắng trong hình nen_rap
const MOI_THE = 2.9; // giây mỗi thẻ
const CAO_TRANH = MAN[3] - 70; // chân màn ảnh dành cho phụ đề: chữ không che chú chó, quả bóng
const kho = new Map(); // tên hình -> Image, hoặc null khi không tải được

export async function napHinhB2(ds) {
  await Promise.all(ds.filter((ten) => !kho.get(ten)).map(async (ten) => {
    const im = new Image();
    im.src = `img/b2n/${ten}.webp`;
    kho.set(ten, await im.decode().then(() => im, () => null));
  }));
}
export const hinhNap = (ten) => kho.get(ten) || null;

// Khuôn mặt vui buồn: vui 0 (buồn) đến 4 (rất vui).
export function veMat(ctx, x, y, r, vui) {
  const p = kep(vui / 4);
  ctx.save();
  ctx.translate(x, y);
  ctx.lineCap = 'round';
  ctx.lineWidth = r * 0.12;
  ctx.strokeStyle = '#102A43';
  ctx.fillStyle = p < 0.35 ? '#A9C1DE' : p < 0.7 ? '#FFE7A8' : '#FFD166';
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#102A43';
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(s * r * 0.34, -r * 0.16, r * 0.11, 0, Math.PI * 2);
    ctx.fill();
  }
  const cong = noi(-0.34, 0.42, p) * r; // khoé miệng cong xuống hay cong lên
  ctx.beginPath();
  ctx.moveTo(-r * 0.42, r * 0.36 - cong * 0.35);
  ctx.quadraticCurveTo(0, r * 0.36 + cong, r * 0.42, r * 0.36 - cong * 0.35);
  ctx.stroke();
  ctx.restore();
}

// Phòng chiếu đứng yên suốt phim: thu nhỏ một lần cho vừa canvas, mỗi khung hình chỉ chép lại nên máy yếu vẫn mượt.
function dungNen() {
  const nen = hinhNap('nen_rap');
  const c = Object.assign(document.createElement('canvas'), { width: W, height: H });
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#4A2A1A';
  ctx.fillRect(0, 0, W, H);
  if (nen) ctx.drawImage(nen, 0, 0, W, H);
  return c;
}

function veThe(ctx, tl, { the, vui_truoc, dem }) {
  const [x, y, w, hh] = MAN;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, hh);
  ctx.clip();
  const im = the && (hinhNap(the.hinh) || hinhNap(the.phu));
  ctx.fillStyle = im ? '#FFF7E8' : '#1B2438';
  ctx.fillRect(x, y, w, hh);
  if (im) { // cả tranh nằm giữa màn ảnh, máy quay tiến chậm vào giữa tranh
    const rong = CAO_TRANH * (im.naturalWidth / im.naturalHeight);
    const phong = itChuyenDong() ? 1 : noi(1, 1.05, kep(tl / MOI_THE, 0, 1.2));
    ctx.save();
    ctx.beginPath();
    ctx.rect(x + (w - rong) / 2, y, rong, CAO_TRANH);
    ctx.clip();
    ctx.drawImage(im, x + (w - rong * phong) / 2, y + (CAO_TRANH * (1 - phong)) / 2, rong * phong, CAO_TRANH * phong);
    ctx.restore();
  } else { // thẻ đã cất đi: màn ảnh tối, một dấu hỏi
    ctx.fillStyle = '#FFD166';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `${190 * bat(kep(tl / 0.5))}px ${TIEU_DE}`;
    ctx.fillText('?', x + w / 2, y + CAO_TRANH / 2 + 10);
  }
  phuDe(ctx, [x, y, w, hh + 13], { cau: dich(the ? the.chu : 'Thiếu một thẻ'), co: 27, ro: roPhuDe(tl, MOI_THE) });
  // số thứ tự của thẻ ở góc trái
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#102A43';
  hopTron(ctx, x + 24, y + 20, 92, 44, 22);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `24px ${NUT_CHU}`;
  ctx.fillText(dem, x + 70, y + 43);
  if (the) {
    const p = em(doan(tl, 0.2, 1.1));
    veMat(ctx, x + w - 71, y + 72, 46 + (itChuyenDong() ? 0 : 3 * Math.sin(tl * 5)), noi(vui_truoc, the.vui, p));
  }
  ctx.restore();
}

// the: các thẻ theo thứ tự chiếu, null là chỗ thiếu thẻ. Gọi ngay trong lúc em bấm nút để tiếng chạy được.
export function chieuBonThe({ the, nhan = 'Chiếu thử câu chuyện', khi_thoat }) {
  let nen = null;
  moRap({
    nhan, rong: W, cao: H, chuyen: 0.35, tu_dong: true, khi_thoat,
    nap: napHinhB2(['nen_rap', ...the.filter(Boolean).flatMap((x) => [x.hinh, x.phu])]),
    doan: the.map((x, i) => ({
      dai: MOI_THE,
      tieng: [...(i ? [] : [[0, 'may_chieu']]), [0.5, x ? x.tieng : 'dem']],
      nhac: x ? 0.35 + x.vui * 0.18 : 0.1,
      ve: (ctx, tl) => {
        nen ||= dungNen();
        ctx.drawImage(nen, 0, 0);
        veThe(ctx, tl, { the: x, vui_truoc: the.slice(0, i).filter(Boolean).pop()?.vui ?? 2, dem: `${i + 1}/${the.length}` });
      },
    })),
  });
}
