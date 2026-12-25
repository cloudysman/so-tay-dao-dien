// Đường rừng đưa thỏ con về nhà: trò Câu này ở phần mấy? và Màn hình lớp của thầy cùng dùng.
// canhRung(...) trả về một cảnh cho sân khấu (san_khau.js), khung nhìn RONG_RUNG x CAO_RUNG:
//   tong: số đèn dọc đường; sang: số đèn đã sáng lúc đầu cảnh; them: số đèn thắp thêm, thỏ nhảy tới đèn vừa thắp;
//   ve_nha: thắp xong thì thỏ nhảy về cửa nhà, thỏ mẹ chạy ra đón; ve_den(ctx, i, x, y): vẽ thêm trên cột đèn thứ i.
import { kep, doan, em, noi, ra, bat, gia, hinh } from './san_khau.js';

export const RONG_RUNG = 1200;
export const CAO_RUNG = 520;
export const HINH_THO = ['duong_rung', 'tho_cho', 'tho_nhay', 'tho_vay', 'tho_me', 'nha_tho', 'den'];

const TREN = 186; // tranh nền cao 800, khung nhìn bắt đầu từ hàng này
const DUONG = 606; // chân thỏ trên đường mòn
const CHAN_DEN = 566;
const [DAU, CUOI] = [104, 772]; // thỏ đứng ở đây lúc đầu và lúc tới đèn cuối
const CUA = [902, 566]; // chỗ thỏ đứng trước cửa nhà
const ME = [1010, 566];
const NHA = { x: 850, y: 214, rong: 340 };
const TAU = Math.PI * 2;

const cho = (k, tong) => noi(DAU, CUOI, k / tong);

function bong(ctx, x, y, rong, mo = 1) {
  ctx.fillStyle = `rgba(8, 16, 40, ${0.34 * mo})`;
  ctx.beginPath();
  ctx.ellipse(x, y + 4, rong / 2, rong / 9, 0, 0, TAU);
  ctx.fill();
}

// Vẽ một hình, chân ở (x, y); chan: hoành độ giữa hai bàn chân trong hình; ep: người lùn xuống bao nhiêu phần.
function dung(ctx, ten, [x, y], cao, { chan = 0.5, ep = 0, xoay = 0 } = {}) {
  const im = hinh(ten);
  const tl = cao / im.naturalHeight;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(xoay);
  ctx.scale(tl * (1 + ep * 0.6), tl * (1 - ep));
  ctx.drawImage(im, -im.naturalWidth * chan, -im.naturalHeight);
  ctx.restore();
}

function quang(ctx, x, y, r, manh) {
  if (manh <= 0) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 4, x, y, r);
  g.addColorStop(0, `rgba(255, 206, 110, ${0.62 * manh})`);
  g.addColorStop(0.35, `rgba(255, 176, 70, ${0.24 * manh})`);
  g.addColorStop(1, 'rgba(255, 170, 60, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
  ctx.restore();
}

// Đèn chưa thắp: cùng hình đèn nhưng phủ tối, làm sẵn một lần.
let den_tat = null;
function hinhDenTat() {
  if (den_tat) return den_tat;
  const im = hinh('den');
  den_tat = Object.assign(document.createElement('canvas'), { width: im.naturalWidth, height: im.naturalHeight });
  const c = den_tat.getContext('2d');
  c.drawImage(im, 0, 0);
  c.globalCompositeOperation = 'source-atop';
  c.fillStyle = 'rgba(22, 28, 66, 0.66)';
  c.fillRect(0, 0, den_tat.width, den_tat.height);
  return den_tat;
}

function trai_tim(ctx, x, y, r, mau) {
  ctx.fillStyle = mau;
  ctx.beginPath();
  ctx.moveTo(x, y + r);
  ctx.bezierCurveTo(x - r * 1.7, y - r * 0.2, x - r * 0.8, y - r * 1.3, x, y - r * 0.45);
  ctx.bezierCurveTo(x + r * 0.8, y - r * 1.3, x + r * 1.7, y - r * 0.2, x, y + r);
  ctx.fill();
}

// Thỏ nhảy từ (x0, y0) tới (x1, y1) trong giây [tu, den], n cú nhảy. Trả về chỗ đứng, độ cao và lúc đang bay.
function buocNhay(t, tu, den, [x0, y0], [x1, y1], n = 2) {
  const p = doan(t, tu, den);
  const cu = Math.min(n - 1, Math.floor(p * n));
  const q = p * n - cu; // phần của cú nhảy hiện tại
  const bay = kep((q - 0.14) / 0.72);
  const dang = p > 0 && p < 1 && bay > 0 && bay < 1;
  const xa = (cu + em(bay)) / n;
  return {
    x: noi(x0, x1, p >= 1 ? 1 : xa), y: noi(y0, y1, p >= 1 ? 1 : xa), cao: dang ? 96 * 4 * bay * (1 - bay) : 0,
    dang, xoay: dang ? noi(-0.24, 0.26, bay) : 0, ep: p > 0 && p < 1 && !dang ? 0.13 : 0,
  };
}

export function canhRung({ tong = 4, sang = 0, them = 0, ve_nha = false, ve_den = null, tieng = true }) {
  const MOI_DEN = them > 3 ? 0.72 : 1.15; // giây thỏ nhảy từ đèn này sang đèn sau; nhiều đèn cùng sáng thì nhảy nhanh hơn
  const buoc = Array.from({ length: them }, (_, i) => 0.15 + i * MOI_DEN); // giây bắt đầu từng chặng nhảy
  const toi = 0.15 + them * MOI_DEN; // giây tới đèn cuối của cảnh này
  const cua = toi + 0.25;
  const gap = cua + 1.3; // giây hai mẹ con gặp nhau
  const dai = ve_nha ? gap + 2.6 : Math.max(0.6, toi + 0.35);
  const tl_den = Math.min(0.6, (CUOI - DAU) / tong / 176); // đông bạn thì đèn nhỏ lại, không đứng chồng lên nhau

  const viTri = (t) => {
    let kq = { x: cho(sang, tong), y: DUONG, cao: 0, dang: false, xoay: 0, ep: 0 };
    buoc.forEach((s, i) => {
      if (t >= s) kq = buocNhay(t, s, s + MOI_DEN - 0.15, [cho(sang + i, tong), DUONG], [cho(sang + i + 1, tong), DUONG]);
    });
    if (ve_nha && t >= cua) kq = buocNhay(t, cua, gap - 0.1, [cho(sang + them, tong), DUONG], CUA);
    return kq;
  };
  const doSang = (i, t) => { // đèn thứ i (đếm từ 0) sáng bao nhiêu phần lúc t
    if (i < sang) return 1;
    if (i >= sang + them) return 0;
    return doan(t, buoc[i - sang] + MOI_DEN - 0.3, buoc[i - sang] + MOI_DEN - 0.05);
  };

  const ve = (ctx, t) => {
    ctx.translate(0, -TREN);
    ctx.drawImage(hinh('duong_rung'), 0, 0, 1200, 800);
    let tong_sang = 0;
    for (let i = 0; i < tong; i += 1) tong_sang += doSang(i, t);
    ctx.fillStyle = `rgba(14, 18, 62, ${noi(0.5, 0.16, tong_sang / tong)})`;
    ctx.fillRect(0, 0, 1200, 800);
    // nhà thỏ, cửa sổ sáng đèn chờ thỏ về
    const nha = hinh('nha_tho');
    const nha_cao = (NHA.rong * nha.naturalHeight) / nha.naturalWidth;
    bong(ctx, NHA.x + NHA.rong / 2, NHA.y + nha_cao - 12, NHA.rong * 0.96);
    ctx.drawImage(nha, NHA.x, NHA.y, NHA.rong, nha_cao);
    quang(ctx, NHA.x + NHA.rong * 0.36, NHA.y + nha_cao * 0.56, 150 + 6 * Math.sin(t * 2.1), 0.85);
    // đèn dọc đường
    const im = hinh('den');
    const [rong, cao] = [im.naturalWidth * tl_den, im.naturalHeight * tl_den];
    for (let i = 0; i < tong; i += 1) {
      const x = cho(i + 1, tong) - 74 * (tl_den / 0.6) - rong * 0.2;
      const s = doSang(i, t);
      const vua_sang = i >= sang ? doan(t, buoc[i - sang] + MOI_DEN - 0.3, buoc[i - sang] + MOI_DEN + 0.35) : 1;
      const nho = s > 0 && vua_sang < 1 ? 1 + 0.12 * Math.sin(Math.PI * vua_sang) : 1; // vừa thắp thì nảy nhẹ một cái
      ctx.save();
      ctx.translate(x + rong * 0.18, CHAN_DEN);
      ctx.scale(nho, nho);
      if (s < 1) ctx.drawImage(hinhDenTat(), -rong * 0.18, -cao, rong, cao);
      if (s > 0) {
        ctx.globalAlpha = s;
        ctx.drawImage(im, -rong * 0.18, -cao, rong, cao);
        ctx.globalAlpha = 1;
      }
      ctx.restore();
      quang(ctx, x + rong * 0.72, CHAN_DEN - cao * 0.6, (170 + 5 * Math.sin(t * 3 + i)) * (tl_den / 0.6), s);
      ve_den?.(ctx, i, x + rong * 0.18, CHAN_DEN - cao * 0.3, s);
    }
    // đom đóm
    for (let i = 0; i < 12; i += 1) {
      const x = (gia(i) * 1200 + 26 * Math.sin(t * 0.7 + i)) % 1200;
      const y = 250 + 270 * gia(i + 30) + 16 * Math.sin(t * 1.1 + i * 2);
      quang(ctx, x, y, 15, 0.35 + 0.35 * Math.sin(t * 2.4 + i * 1.7));
    }
    // thỏ mẹ chạy ra cửa đón
    const v = viTri(t);
    if (ve_nha && t > cua + 0.5) {
      const p = doan(t, cua + 0.5, cua + 0.95);
      const nhun = t > gap ? 14 * Math.abs(Math.sin((t - gap) * 5)) * Math.exp(-(t - gap) * 0.9) : 0;
      bong(ctx, ...ME, 120, p);
      dung(ctx, 'tho_me', [noi(972, ME[0], ra(p)), ME[1] - nhun], 224 * noi(0.55, 1, bat(p)), {});
    }
    // thỏ con
    bong(ctx, v.x, v.y, 108 - v.cao * 0.4, 1 - v.cao / 190);
    if (v.dang) {
      dung(ctx, 'tho_nhay', [v.x, v.y - v.cao + 6], 172, { xoay: v.xoay });
    } else if (ve_nha && t >= gap) {
      const nhay = 26 * Math.abs(Math.sin((t - gap) * 5.4)) * Math.exp(-(t - gap) * 0.7);
      dung(ctx, 'tho_vay', [v.x, v.y - nhay], 198, {});
    } else {
      dung(ctx, 'tho_cho', [v.x, v.y - v.cao], 192, { chan: 0.43, ep: v.ep + 0.012 * Math.sin(t * 2.6) });
    }
    if (ve_nha && t > gap) {
      for (let i = 0; i < 9; i += 1) {
        const tu = gap + i * 0.2;
        const p = doan(t, tu, tu + 1.7);
        if (p <= 0 || p >= 1) continue;
        ctx.globalAlpha = 1 - p * p;
        trai_tim(ctx, 956 + 150 * (gia(i + 7) - 0.5) + 16 * Math.sin(p * 7 + i), 420 - 170 * ra(p), 13 + 9 * gia(i), i % 2 ? '#FFD166' : '#EF476F');
        ctx.globalAlpha = 1;
      }
    }
  };

  const ds_tieng = [];
  for (const s of buoc) ds_tieng.push([s + 0.06, 'nhay'], [s + MOI_DEN * 0.5, 'nhay'], [s + MOI_DEN - 0.22, 'bup']);
  if (ve_nha) ds_tieng.push([cua + 0.08, 'nhay'], [cua + 0.6, 'nhay'], [gap, 'vui'], [gap + 0.7, 'vo_tay']);
  return { dai, ve, tieng: tieng ? ds_tieng : [] };
}
