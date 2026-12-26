// Phòng chiếu của trò Máy chiếu chuyện: rèm kéo ra, phim đếm 3 2 1, máy chiếu quay và chiếu bốn tranh lên màn theo thứ tự
// cho trước, hàng ghế đầu có khủng long, bạn cổ dài và thỏ ngồi xem. Trả về các đoạn phim cho rạp (rap.js).
import { hinh, kep, doan, em, noi, gia } from './san_khau.js';
import { hopTron, phuDe, catDong, TIEU_DE, NUT_CHU } from './rap.js';

export const RONG_PHONG = 1200;
export const CAO_PHONG = 900;
export const HINH_PHONG = ['kl_cam', 'ban_vay', 'tho_cho'];
const MAN = [135, 54, 930, 620]; // màn chiếu: x, y, rộng, cao
const MAY = [600, 846]; // giữa thân máy chiếu
const DEM = [0.75, 1.4, 2.05]; // giây hiện số 3, 2, 1
const MO_MAN = 2.7;
const DOI_TRANH = 0.26; // giây tranh cũ trượt đi, tranh mới trượt vào, như máy chiếu phim đèn chiếu
const TAU = Math.PI * 2;

const taoLop = () => Object.assign(document.createElement('canvas'), { width: RONG_PHONG, height: CAO_PHONG });

// Phần không đổi của căn phòng: tường tối, viền màn chiếu.
function vePhongTrong() {
  const c = taoLop();
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(600, 380, 200, 600, 420, 820);
  g.addColorStop(0, '#1D3B5C');
  g.addColorStop(1, '#07121F');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, RONG_PHONG, CAO_PHONG);
  ctx.save();
  ctx.shadowColor = 'rgba(255, 233, 190, 0.55)';
  ctx.shadowBlur = 70;
  ctx.fillStyle = '#FFF7E8';
  hopTron(ctx, MAN[0] - 12, MAN[1] - 12, MAN[2] + 24, MAN[3] + 24, 18);
  ctx.fill();
  ctx.restore();
  return c;
}

// Bóng khán giả: hình nhân vật tô kín một màu tối, chỉ còn đường viền.
function bongKhan(ten, cao) {
  const im = hinh(ten);
  const rong = (cao * im.naturalWidth) / im.naturalHeight;
  const c = Object.assign(document.createElement('canvas'), { width: Math.ceil(rong), height: cao });
  const ctx = c.getContext('2d');
  ctx.drawImage(im, 0, 0, rong, cao);
  ctx.globalCompositeOperation = 'source-in';
  ctx.fillStyle = '#050C16';
  ctx.fillRect(0, 0, rong, cao);
  return c;
}

function anhVuaMan(ctx, ten, phong, lech = 0) {
  const im = hinh(ten);
  if (!im) return;
  const [x, y, w, cao] = MAN;
  const tl = Math.max(w / im.naturalWidth, cao / im.naturalHeight) * phong;
  const [rong_ve, cao_ve] = [im.naturalWidth * tl, im.naturalHeight * tl];
  ctx.drawImage(im, x + (w - rong_ve) / 2 + lech, y + (cao - cao_ve) / 2, rong_ve, cao_ve);
}

function cuonPhim(ctx, x, y, r, goc) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#FF7A21';
  ctx.strokeStyle = '#102A43';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, TAU);
  ctx.fill();
  ctx.stroke();
  ctx.rotate(goc);
  ctx.fillStyle = '#102A43';
  for (let i = 0; i < 5; i += 1) {
    ctx.rotate(TAU / 5);
    ctx.beginPath();
    ctx.arc(0, -r * 0.56, r * 0.21, 0, TAU);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.16, 0, TAU);
  ctx.fill();
  ctx.restore();
}

// Rèm hai bên màn; mo: 0 khép, 1 mở hết.
function rem(ctx, mo) {
  for (const huong of [-1, 1]) {
    const rong = noi(610, 104, mo);
    ctx.save();
    if (huong > 0) {
      ctx.translate(RONG_PHONG, 0);
      ctx.scale(-1, 1);
    }
    const so_nep = 7;
    for (let i = 0; i < so_nep; i += 1) {
      const x0 = (rong * i) / so_nep;
      const g = ctx.createLinearGradient(x0, 0, x0 + rong / so_nep, 0);
      g.addColorStop(0, '#8E1230');
      g.addColorStop(0.5, '#EF476F');
      g.addColorStop(1, '#7A0F2A');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(x0, 0);
      ctx.lineTo(x0 + rong / so_nep + 1, 0);
      ctx.lineTo(x0 + rong / so_nep + 1, 724);
      ctx.quadraticCurveTo(x0 + rong / so_nep / 2, 752, x0, 724);
      ctx.fill();
    }
    ctx.restore();
  }
}

// the: bốn thẻ theo thứ tự chiếu [{ anh, chu, tieng }]; noi_tu: từ nối của từng tranh (không có thì chỉ hiện chữ trên thẻ);
// mau: màu từng phần [{ nen, chu }]; bai_hoc: có thì thêm một đoạn cuối "Phim muốn nói gì?".
export function phongChieu({ the, noi_tu = [], mau = [], bai_hoc = '', dai_tranh = 2 }) {
  let phong_trong = null;
  let khan = null;

  // t: giây tính từ đầu phim, để máy chiếu, bụi sáng, khán giả chuyển động liền mạch qua các đoạn.
  const phong = (ctx, t, mo, trong_man) => {
    phong_trong ||= vePhongTrong();
    khan ||= [['kl_cam', 250, 158, 0], ['ban_vay', 262, 960, 1.7], ['tho_cho', 236, 1086, 3.1]].map(([ten, cao, x, pha]) => ({ im: bongKhan(ten, cao), cao, x, pha }));
    ctx.drawImage(phong_trong, 0, 0);
    ctx.save();
    hopTron(ctx, ...MAN, 10);
    ctx.clip();
    trong_man(ctx);
    ctx.restore();
    // luồng sáng từ ống kính tới mép dưới màn chiếu, có bụi bay; không đè lên màn để tranh và chữ giữ đúng màu
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, MAN[1] + MAN[3] + 12, RONG_PHONG, CAO_PHONG);
    ctx.clip();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createLinearGradient(0, MAY[1] - 50, 0, MAN[1] + MAN[3]);
    const rung = 0.02 * Math.sin(t * 31) + 0.012 * Math.sin(t * 53);
    g.addColorStop(0, `rgba(255, 236, 190, ${(0.4 + rung) * mo})`);
    g.addColorStop(1, `rgba(255, 236, 190, ${(0.12 + rung) * mo})`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(MAY[0] - 14, MAY[1] - 46);
    ctx.lineTo(MAN[0] + 30, MAN[1] + MAN[3]);
    ctx.lineTo(MAN[0] + MAN[2] - 30, MAN[1] + MAN[3]);
    ctx.lineTo(MAY[0] + 14, MAY[1] - 46);
    ctx.fill();
    ctx.fillStyle = `rgba(255, 246, 220, ${0.5 * mo})`;
    for (let i = 0; i < 16; i += 1) {
      const p = (gia(i) + t * (0.03 + 0.03 * gia(i + 40))) % 1;
      const x = MAY[0] + (gia(i + 80) - 0.5) * 760 * p;
      ctx.beginPath();
      ctx.arc(x, noi(MAY[1] - 60, MAN[1] + MAN[3], p), 1.4 + 1.8 * gia(i + 120), 0, TAU);
      ctx.fill();
    }
    ctx.restore();
    rem(ctx, em(mo));
    for (const k of khan) {
      const nhun = 5 * Math.sin(t * 2.4 + k.pha);
      ctx.drawImage(k.im, k.x - k.im.width / 2, CAO_PHONG - k.cao * 0.7 + nhun);
    }
    // máy chiếu
    cuonPhim(ctx, MAY[0] - 52, MAY[1] - 44, 42, t * 4.2);
    cuonPhim(ctx, MAY[0] + 48, MAY[1] - 34, 34, t * 5.2);
    ctx.fillStyle = '#2EC4B6';
    ctx.strokeStyle = '#102A43';
    ctx.lineWidth = 6;
    hopTron(ctx, MAY[0] - 92, MAY[1] - 6, 184, 74, 18);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFD166';
    ctx.beginPath();
    ctx.arc(MAY[0], MAY[1] + 30, 21, 0, TAU);
    ctx.fill();
    ctx.stroke();
  };

  const demNguoc = (ctx, t) => {
    ctx.fillStyle = '#FFF7E8';
    ctx.fillRect(...MAN);
    const [cx, cy] = [MAN[0] + MAN[2] / 2, MAN[1] + MAN[3] / 2];
    const i = DEM.findLastIndex((s) => t >= s);
    if (i < 0) return;
    const p = kep((t - DEM[i]) / (DEM[1] - DEM[0]));
    ctx.fillStyle = 'rgba(16, 42, 67, 0.13)';
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, 640, -TAU / 4, -TAU / 4 + TAU * p);
    ctx.fill();
    ctx.strokeStyle = '#102A43';
    ctx.lineWidth = 9;
    for (const r of [186, 226]) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, TAU);
      ctx.stroke();
    }
    ctx.fillStyle = '#102A43';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `${260 - 40 * em(kep(p * 4))}px ${TIEU_DE}`;
    ctx.fillText(String(3 - i), cx, cy + 14);
  };

  const cac = [{
    dai: MO_MAN, cat: true, tieng: [[0, 'may_chieu'], ...DEM.map((s) => [s, 'dem'])],
    ve: (ctx, tl) => phong(ctx, tl, doan(tl, 0.05, 0.85), (c) => demNguoc(c, tl)),
  }];
  let bd = MO_MAN;
  the.forEach((x, i) => {
    const tu = bd;
    cac.push({
      dai: dai_tranh, cat: true, tieng: [[0, 'dap_bang'], [0.16, x.tieng]],
      ve: (ctx, tl) => phong(ctx, tu + tl, 1, (c) => {
        const p = em(doan(tl, 0, DOI_TRANH));
        if (p < 1) { // cảnh trước trượt đi cùng lúc tranh mới trượt vào, màn chiếu không lúc nào trống
          c.save();
          c.translate(-MAN[2] * p, 0);
          if (i > 0) anhVuaMan(c, the[i - 1].anh, 1.08);
          else demNguoc(c, MO_MAN);
          c.restore();
        }
        anhVuaMan(c, x.anh, 1.01 + 0.07 * (tl / dai_tranh), MAN[2] * (1 - p));
        if (p === 1) phuDe(c, MAN, { cau: noi_tu[i] ? `${x.chu[0].toLowerCase()}${x.chu.slice(1)}` : x.chu, noi: noi_tu[i], nen: mau[i]?.nen, chu: mau[i]?.chu, co: 34 });
      }),
    });
    bd += dai_tranh;
  });
  if (bai_hoc) {
    const tu = bd;
    cac.push({
      dai: 4, cat: true, nhac: 0.25, tieng: [[0.1, 'vui'], [0.5, 'vo_tay']],
      ve: (ctx, tl) => phong(ctx, tu + tl, 1, (c) => {
        anhVuaMan(c, the[the.length - 1].anh, 1.08);
        c.fillStyle = `rgba(16, 42, 67, ${0.55 * em(doan(tl, 0, 0.4))})`;
        c.fillRect(...MAN);
        const p = em(doan(tl, 0.15, 0.55));
        const [cx, cy] = [MAN[0] + MAN[2] / 2, MAN[1] + MAN[3] / 2];
        c.translate(cx, cy + 40 * (1 - p));
        c.globalAlpha = p;
        c.fillStyle = '#EF476F';
        hopTron(c, -400, -130, 800, 260, 40);
        c.fill();
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillStyle = '#102A43';
        c.font = `44px ${TIEU_DE}`;
        c.fillText('Phim muốn nói gì?', 0, -74);
        c.font = `42px ${NUT_CHU}`;
        catDong(c, bai_hoc, 720, 2).forEach((d, j) => c.fillText(d, 0, 0 + j * 56));
      }),
    });
  }
  return cac;
}
