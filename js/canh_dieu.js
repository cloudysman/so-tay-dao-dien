// Các cảnh khủng long thả diều: trò Cứu diều, phim của lớp và Màn hình lớp của thầy đều diễn bằng tệp này.
// Mỗi cảnh trong CANH là { dai, ve(ctx, t), tieng, loi } cho sân khấu (san_khau.js); chuyện và chữ lấy theo slide buổi 2.
// Công viên rộng 1500, cao 1000; máy quay nhìn một khung 1200 x 800 trong đó. Mọi vị trí tính theo công viên.
import { RONG, CAO, kep, doan, noi, em, vao, ra, bat, nay, moc, luc, gia, hinh } from './san_khau.js';
import { itChuyenDong } from './hieu_ung.js';

const TAU = Math.PI * 2;
const VUON = [1500, 1000];
const DAT = 854; // mặt cỏ chỗ nhân vật đứng
const GOC_CAY = [450, 772]; // giữa gốc cây, chỗ thân chạm cỏ
const MAC = { x: 846, y: 330, goc: 0.32 }; // con diều lúc mắc trên đầu cành
const BAY = { x: 1290, y: 262, goc: 0.35 }; // con diều lúc bay cao
const TRAI = 805; // hai chỗ khủng long hay đứng
const PHAI = 1040;

// Hình rời do cong_cu/dung_hinh_b2.py cắt ra: [rộng, cao, hoành độ giữa hai bàn chân], tính bằng px của hình.
const CO_HINH = {
  kl_cam: [286, 431, 167],
  kl_reo: [327, 438, 169],
  kl_hoang: [334, 436, 170],
  kl_buon: [286, 429, 155],
  kl_keo: [355, 422, 151],
  kl_nguong: [274, 431, 150],
  kl_om: [301, 462, 179],
  kl_vay: [336, 447, 173],
  kl_chay_1: [337, 415, 147],
  kl_chay_2: [306, 389, 144],
  kl_huc: [423, 310, 146],
  kl_bay: [482, 303, 241],
  kl_choang: [323, 381, 183],
  kl_rung: [364, 419, 207],
  kl_sieu: [388, 421, 122],
  ban_vay: [358, 411, 174],
  ban_di: [405, 379, 189],
  ban_vuon: [377, 432, 197],
  chim_len: [262, 228, 150],
  chim_xuong: [284, 205, 150],
  chim_keo: [290, 180, 123],
};
const TL = 0.858; // một px của hình khủng long bằng chừng này đơn vị sân khấu: khủng long cao khoảng 370
const TL_BAN = 0.98;
const TL_CHIM = 0.62;
const TL_CAY = 0.58;
const CAY = [1367, 1001, 407]; // cây đứng
const CAY_NGA = [1458, 748, 150, 542]; // cây đã đổ: rộng, cao, giữa bầu rễ
const DIEU = { rong: 142, cao: 154, giua: 0.43 }; // giua: chỗ hai nan diều cắt nhau, tính từ đỉnh diều

// Chỗ bàn tay (hoặc mỏ) giữ dây trên từng hình, theo phần của bề rộng và chiều cao hình.
const TAY = {
  kl_cam: [0.9, 0.53], kl_reo: [0.91, 0.33], kl_hoang: [0.93, 0.38], kl_buon: [0.8, 0.77], kl_keo: [0.26, 0.36], kl_nguong: [0.9, 0.72],
  kl_vay: [0.5, 0.58], kl_chay_1: [0.9, 0.53], kl_chay_2: [0.9, 0.56], kl_rung: [0.06, 0.55], kl_sieu: [0.1, 0.66], kl_bay: [0.95, 0.48],
  kl_om: [0.6, 0.6], kl_choang: [0.75, 0.9], ban_vuon: [0.06, 0.18],
};
const TAY_CHE = new Set(['kl_sieu']); // dáng chống nạnh: bàn tay nằm sau cánh tay, dây phải vẽ đè lên người mới thấy là đang cầm

export const HINH_DIEU = [...Object.keys(CO_HINH), 'dieu', 'may_trang', 'may_mua', 'cay', 'cay_nga', 'cong_vien'];

// ---------- Vẽ từng thứ ----------
function mayQuay(ctx, [x, y, z]) {
  const [rong, cao] = [RONG / z, CAO / z];
  const trai = kep(x - rong / 2, 0, VUON[0] - rong);
  ctx.scale(z, z);
  ctx.translate(-trai, -kep(y - cao / 2, 0, VUON[1] - cao));
  return trai;
}

function troi(ctx, t, trai, toi) {
  const lech = (trai - 300) * 0.12; // cảnh xa trôi chậm hơn khi máy quay lia
  ctx.drawImage(hinh('cong_vien'), lech, 0, ...VUON);
  for (const [x, y, rong, cham] of [[1230, 330, 250, 5], [700, 230, 170, 3.5], [1400, 560, 130, 2.5]]) {
    const cao = (rong * 227) / 411;
    ctx.globalAlpha = 0.92 * (1 - toi);
    ctx.drawImage(hinh('may_trang'), x + lech * 2 + ((t * cham) % 60), y - cao, rong, cao);
  }
  ctx.globalAlpha = 1;
}

// Ngọn cây lệch bao nhiêu lúc t: gió thổi nhẹ cộng với các cú rung (lac).
const lechNgon = (t, lac) => 5 * Math.sin(1.25 * t) + 3 * Math.sin(2.7 * t + 1) + lac;
const rung = (t, ds) => ds.reduce((tong, [s, manh, tat = 2.8]) => (t < s ? tong : tong + manh * Math.exp(-tat * (t - s)) * Math.sin(16 * (t - s))), 0);

// nga: cây nghiêng bao nhiêu radian. Nghiêng quá nửa đường thì thay bằng hình cây bật gốc, lá bụi che lúc thay.
const NUA_DUONG = 0.8;
function cay(ctx, t, lac, nga) {
  const [w, h, goc_x] = CAY;
  const tl = TL_CAY;
  const im = hinh('cay');
  const nam = doan(nga, 0.6, Math.PI / 2);
  bong(ctx, noi(462, 800, nam), noi(135, 400, nam), 0.9, noi(778, 806, nam));
  ctx.save();
  if (nga >= NUA_DUONG) {
    ctx.translate(432, 698);
    ctx.rotate(nga - Math.PI / 2);
    ctx.scale(tl, tl);
    ctx.drawImage(hinh('cay_nga'), -CAY_NGA[2], -CAY_NGA[3]);
    ctx.restore();
    return;
  }
  ctx.translate(...GOC_CAY);
  if (nga) {
    ctx.rotate(nga);
    ctx.scale(tl, tl);
    ctx.drawImage(im, -goc_x, -h);
    ctx.restore();
    return;
  }
  // Cắt cây thành các lát ngang, lát càng cao càng lệch nhiều: gốc đứng yên, tán đung đưa mềm.
  const lat = 44;
  const day_lat = h / lat;
  for (let i = 0; i < lat; i += 1) {
    const cao = 1 - (i + 0.5) / lat; // 0 ở gốc, 1 ở ngọn
    const lech = cao * cao * (lechNgon(t - cao * 0.25, lac));
    ctx.drawImage(im, 0, i * day_lat, w, day_lat, -goc_x * tl + lech, -h * tl * (1 - i / lat), w * tl, day_lat * tl + 0.8);
  }
  ctx.restore();
}

function bong(ctx, x, rong, mo = 1, y = DAT) {
  ctx.fillStyle = `rgba(20, 70, 30, ${0.26 * mo})`;
  ctx.beginPath();
  ctx.ellipse(x, y - 4, rong, rong * 0.17, 0, 0, TAU);
  ctx.fill();
}

// Đổi một điểm trên hình (phần bề rộng, phần chiều cao) thành vị trí trong công viên, theo đúng dáng đang vẽ.
function diem(v, [px, py]) {
  const [w, h, chan] = CO_HINH[v.ten];
  const x = (px * w - chan) * v.lat * v.tl * (1 + v.ep * 0.6);
  const y = (py - 1) * h * v.tl * (1 - v.ep);
  const [c, s] = [Math.cos(v.xoay), Math.sin(v.xoay)];
  return [v.x + x * c - y * s, v.y + x * s + y * c];
}

function vai(ctx, v) {
  const [w, h, chan] = CO_HINH[v.ten];
  ctx.save();
  ctx.translate(v.x, v.y);
  ctx.rotate(v.xoay);
  ctx.scale(v.lat * v.tl * (1 + v.ep * 0.6), v.tl * (1 - v.ep));
  ctx.drawImage(hinh(v.ten), -chan, -h, w, h);
  ctx.restore();
}

function day(ctx, [x1, y1], [x2, y2], trung) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) * 0.35 + ((y1 + y2) / 2) * 0.65 + trung, x2, y2);
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(30, 70, 120, 0.45)';
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 3.4;
  ctx.stroke();
}

// Con diều và hai dải đuôi. dieu(t) cho biết diều ở đâu lúc t; đuôi đi theo chỗ diều vừa đi qua nên bay trễ và lượn mềm.
// nam: 0 là diều trên không, 1 là diều nằm bẹp trên cỏ (dẹt lại, đuôi xoài sang trái).
function conDieu(ctx, t, dieu) {
  const { x, y, goc, nam = 0 } = dieu(t);
  const dep = 1 - 0.42 * nam;
  const goc_duoi = (d) => { // đỉnh dưới của con diều
    const xa = DIEU.cao * (1 - DIEU.giua);
    return [d.x - Math.sin(d.goc) * xa, d.y + Math.cos(d.goc) * xa * (1 - 0.42 * (d.nam || 0))];
  };
  for (const [mau, ben] of [['#F4B400', -1], ['#E53935', 1]]) {
    ctx.beginPath();
    ctx.moveTo(...goc_duoi({ x, y, goc, nam }));
    for (let k = 1; k <= 9; k += 1) {
      const cu = goc_duoi(dieu(t - k * 0.028));
      const lac = Math.sin(t * 5 - k * 0.75 + ben) * k * 1.5 * (1 - nam);
      ctx.lineTo(cu[0] + ben * k * 3.4 * (1 - nam) + lac - k * 10 * nam, cu[1] + k * 8.6 * (1 - nam) + nam * (ben * k * 2.2 + 5 * Math.sin(k)));
    }
    ctx.strokeStyle = mau;
    ctx.lineWidth = 10;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();
  }
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, dep);
  ctx.rotate(goc);
  ctx.drawImage(hinh('dieu'), -DIEU.rong / 2, -DIEU.cao * DIEU.giua, DIEU.rong, DIEU.cao);
  ctx.restore();
}

// ---------- Hạt: lá, bụi, sao, mưa ----------
const MAU_LA = ['#7CB518', '#9BC53D', '#5B9A1F', '#B5D334'];
function laRoi(ctx, t, s, n, [x0, y0, rong], cham = 1) {
  for (let i = 0; i < n; i += 1) {
    const tre = gia(i + s * 7) * 0.5;
    const tu = (t - s - tre) / cham;
    if (tu < 0) continue;
    const x_dau = x0 + (gia(i * 3 + s) - 0.5) * rong;
    const y_dau = y0 + gia(i * 5 + s) * 90;
    const y_dat = DAT - 60 + gia(i * 11 + s) * 110;
    const y = Math.min(y_dat, y_dau + 60 * tu + 95 * tu * tu);
    const bay = y < y_dat ? 1 : 0;
    const lac = Math.sin(tu * 4 + i) * 26 * kep(tu * 2);
    ctx.save();
    ctx.translate(x_dau + (bay ? lac : Math.sin(((y_dat - y_dau) / 150) * 4 + i) * 26), y);
    ctx.rotate(bay ? Math.sin(tu * 5 + i) * 1.1 + i : i);
    ctx.scale(1, bay ? 0.55 + 0.45 * Math.sin(tu * 6 + i) : 0.5);
    ctx.fillStyle = MAU_LA[i % MAU_LA.length];
    ctx.beginPath();
    ctx.moveTo(-17, 0);
    ctx.quadraticCurveTo(0, -14, 17, 0);
    ctx.quadraticCurveTo(0, 14, -17, 0);
    ctx.fill();
    ctx.strokeStyle = 'rgba(40, 80, 10, 0.5)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-15, 0);
    ctx.lineTo(13, 0);
    ctx.stroke();
    ctx.restore();
  }
}

function bui(ctx, t, s, n, [x, y, rong], co = 1, dai = 0.9) {
  const p = (t - s) / dai;
  if (p <= 0 || p >= 1) return;
  for (let i = 0; i < n; i += 1) {
    const huong = gia(i * 7 + s) * 2 - 1;
    const r = (26 + gia(i * 3 + s) * 38) * co * (0.4 + ra(p));
    const [bx, by] = [x + huong * rong * (0.45 + 0.55 * ra(p)), y - gia(i * 13 + s) * 46 * co * ra(p)];
    const mem = ctx.createRadialGradient(bx, by, r * 0.15, bx, by, r);
    mem.addColorStop(0, `rgba(240, 230, 204, ${0.9 * (1 - p) ** 1.3})`);
    mem.addColorStop(1, 'rgba(240, 230, 204, 0)');
    ctx.fillStyle = mem;
    ctx.fillRect(bx - r, by - r, r * 2, r * 2);
  }
}

function saoBon(ctx, x, y, r, mau) {
  ctx.fillStyle = mau;
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const goc = (i * Math.PI) / 4 - Math.PI / 2;
    const xa = i % 2 ? r * 0.36 : r;
    ctx[i ? 'lineTo' : 'moveTo'](x + Math.cos(goc) * xa, y + Math.sin(goc) * xa);
  }
  ctx.fill();
}
function noSao(ctx, t, s, [x, y], n = 14, xa = 190, dai = 0.8) {
  const p = (t - s) / dai;
  if (p <= 0 || p >= 1) return;
  for (let i = 0; i < n; i += 1) {
    const goc = (i / n) * TAU + gia(i) * 0.4;
    const d = xa * (0.35 + 0.65 * gia(i * 3)) * ra(p);
    saoBon(ctx, x + Math.cos(goc) * d, y + Math.sin(goc) * d * 0.85, 22 * (1 - p) * (0.6 + gia(i * 5)), i % 3 ? '#FFD166' : '#FFFFFF');
  }
}
function saoChoang(ctx, t, tu, den, [x, y]) {
  const mo = doan(t, tu, tu + 0.2) * (1 - doan(t, den - 0.3, den));
  if (!mo) return;
  for (let i = 0; i < 4; i += 1) {
    const goc = t * 4.6 + (i * TAU) / 4;
    ctx.globalAlpha = mo * (Math.sin(goc) > 0 ? 1 : 0.55);
    saoBon(ctx, x + Math.cos(goc) * 92, y + Math.sin(goc) * 24, 19, '#FFD166');
  }
  ctx.globalAlpha = 1;
}

// Vệt gió: vài nét trắng cong lướt theo một hướng.
function vetGio(ctx, t, tu, den, huong = -1, vung = [180, 620]) {
  for (let i = 0; i < 9; i += 1) {
    const s = noi(tu, den - 0.5, gia(i * 3 + 1));
    const p = (t - s) / 0.75;
    if (p <= 0 || p >= 1) continue;
    const x = huong < 0 ? noi(1560, 260, em(p)) : noi(180, 1560, em(p));
    const y = noi(...vung, gia(i * 7 + 2));
    ctx.strokeStyle = `rgba(255, 255, 255, ${0.85 * Math.sin(Math.PI * p)})`;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.bezierCurveTo(x - huong * 70, y - 26, x - huong * 150, y + 24, x - huong * 230, y - 4);
    ctx.stroke();
  }
}

function mua(ctx, t, manh) {
  if (!manh) return;
  ctx.strokeStyle = `rgba(226, 240, 255, ${0.62 * manh})`;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i < 150; i += 1) {
    if (gia(i * 9) > manh) continue;
    const dai = 30 + gia(i) * 34;
    const y = ((gia(i * 3) * 1150 + t * (1150 + gia(i * 5) * 350)) % 1150) - 80;
    const x = gia(i * 7) * 1800 - y * 0.24;
    ctx.moveTo(x, y);
    ctx.lineTo(x - dai * 0.24, y + dai);
  }
  ctx.stroke();
  ctx.lineWidth = 2.6;
  for (let i = 0; i < 26; i += 1) { // giọt nước toé vòng trên cỏ
    const nhip = t / 0.62 + gia(i);
    const [vong, p] = [Math.floor(nhip), nhip % 1];
    if (gia(i * 5) > manh) continue;
    ctx.strokeStyle = `rgba(235, 246, 255, ${0.75 * (1 - p)})`;
    ctx.beginPath();
    ctx.ellipse(300 + gia(i * 17 + vong * 31) * 1200, 760 + gia(i * 23 + vong * 13) * 210, 5 + 24 * p, 2 + 7 * p, 0, 0, TAU);
    ctx.stroke();
  }
}

// ---------- Diễn xuất ----------
// Một vai đi theo thời gian. dang: [[giây, tên hình, lật]]; x, y, xoay: hàm của t. Lúc đổi dáng thì lún xuống rồi bật lên
// một chút, đứng yên thì thở nhẹ, nên dáng này sang dáng kia không bị giật.
// san: chỗ cỏ dưới chân vai này; vai đứng lùi về sau thì nhỏ hơn DAT, bóng nằm theo.
function dienVien(t, { dang, x, san = DAT, y = () => san, xoay = () => 0, tl = TL, ep = () => 0, bong: co_bong = true }) {
  const chon = luc(t, dang.map(([s, ten, lat = 1]) => [s, { ten, lat }]));
  let nen = 0.009 * Math.sin(t * 2.6) + ep(t);
  for (const [s] of dang.slice(1)) {
    if (t >= s - 0.08 && t < s) nen += (0.13 * (t - s + 0.08)) / 0.08;
    else if (t >= s && t < s + 0.8) nen += 0.13 * Math.exp(-7 * (t - s)) * Math.cos(20 * (t - s));
  }
  return { ...chon.gt, x: x(t), y: y(t), xoay: xoay(t), tl, ep: nen, san, bong: co_bong, truoc: chon.truoc, tu: chon.tu };
}
// Nhảy: các cú nhảy [giây bắt đầu, dài mấy giây, cao bao nhiêu] tính ra độ cao đang ở.
const nhay = (t, ds) => ds.reduce((cao, [s, dai, len]) => {
  const p = (t - s) / dai;
  return p > 0 && p < 1 ? cao + 4 * len * p * (1 - p) : cao;
}, 0);
// Chạy, bay: đổi qua đổi lại hai hình theo nhịp.
const nhip = (t, dai, ...ten) => ten[Math.floor(Math.max(0, t) / dai) % ten.length];

// Chỗ tay giữ dây; vừa đổi dáng thì trượt từ tay dáng cũ sang tay dáng mới, dây không bị giật.
function choTay(v) {
  const moi = diem(v, TAY[v.ten]);
  if (!v.truoc || v.tu > 0.14) return moi;
  const cu = diem({ ...v, ...v.truoc }, TAY[v.truoc.ten]);
  const p = em(v.tu / 0.14);
  return [noi(cu[0], moi[0], p), noi(cu[1], moi[1], p)];
}

const dieuBay = (t) => ({ x: BAY.x + 17 * Math.sin(1.3 * t), y: BAY.y + 13 * Math.sin(1.9 * t + 0.6), goc: BAY.goc + 0.07 * Math.sin(1.7 * t) });
const dieuMac = (t, lac = 0, [dx, dy] = [0, 0]) => ({ x: MAC.x + 0.62 * lechNgon(t - 0.2, lac) + dx, y: MAC.y + dy, goc: MAC.goc + 0.035 * Math.sin(1.7 * t) + lac * 0.004 });
// Đi theo đường cong từ a qua gần b tới c.
const cong = (a, b, c, p) => (1 - p) ** 2 * a + 2 * p * (1 - p) * b + p * p * c;

const QUAY = [900, 550, 1];
const LIA_TRAI = [600, 550, 1];
const quayTheo = (ds) => (t) => [0, 1, 2].map((i) => moc(t, ds.map(([s, o, kieu]) => [s, o[i], kieu])));

// Dựng cảnh: ds_vai(t) trả về các vai theo thứ tự vẽ, vai nào có giu thì cầm dây diều; trung(t): dây chùng bao nhiêu.
function canh(dai, { quay = () => QUAY, lac = () => 0, nga = () => 0, dieu, dieu_truoc = false, trung = () => 0, co_day = () => true,
  ds_vai = () => [], xa = () => {}, sau = () => {}, truoc = () => {}, toi = () => 0, manh_mua = () => 0, rung_may = [] }, tieng = [], loi = []) {
  const ve = (ctx, t) => {
    const khong_rung = itChuyenDong();
    const lech_may = khong_rung ? 0 : rung(t, rung_may);
    const [qx, qy, qz] = quay(t);
    const trai = mayQuay(ctx, [qx + lech_may, qy + lech_may * 0.6, qz]);
    const do_toi = toi(t);
    const phuToi = (dam) => {
      if (!do_toi) return;
      ctx.fillStyle = `rgba(34, 48, 80, ${dam * do_toi})`;
      ctx.fillRect(0, 0, ...VUON);
    };
    troi(ctx, t, trai, do_toi);
    phuToi(0.42);
    xa(ctx, t);
    cay(ctx, t, lac(t), nga(t));
    phuToi(0.28);
    sau(ctx, t);
    const vai_dien = ds_vai(t);
    vai_dien.forEach((v) => {
      if (!v.bong) return;
      const cao = v.san - v.y;
      bong(ctx, v.x, 112 * (v.tl / TL) * kep(1 - cao / 500, 0.35, 1), kep(1 - cao / 260, 0.25, 1), v.san);
    });
    const giu = vai_dien.find((v) => v.giu);
    const d = dieu(t); // null: khủng long đang ôm diều trong lòng
    const veDay = () => { if (d && giu && co_day(t)) day(ctx, choTay(giu), [d.x - 12, d.y + 26], trung(t)); };
    const day_truoc = giu && TAY_CHE.has(giu.ten);
    if (!day_truoc) veDay();
    if (d && !dieu_truoc) conDieu(ctx, t, dieu);
    vai_dien.forEach((v) => vai(ctx, v));
    if (day_truoc) veDay();
    if (d && dieu_truoc) conDieu(ctx, t, dieu);
    truoc(ctx, t);
    phuToi(0.14);
    mua(ctx, t, manh_mua(t));
  };
  return { dai, ve, tieng, loi };
}

// Khủng long đứng buồn nhìn lên cây: mở đầu của mọi cách giải quyết.
const BUON = [0, 'kl_buon', -1];
const TAN_CAY = [700, 250, 420]; // vùng lá rụng: giữa tán, bề rộng

// ---------- Các cảnh ----------
export const CANH = {};

// Mở đầu: khủng long thả diều vui vẻ.
CANH.muon = canh(3.4, {
  quay: quayTheo([[0, [940, 540, 1.1]], [3.2, QUAY]]),
  dieu: dieuBay,
  trung: (t) => 10 + 8 * Math.sin(t * 1.3),
  ds_vai: (t) => [{ ...dienVien(t, { dang: [[0, 'kl_cam']], x: () => TRAI, y: () => DAT - nhay(t, [[0.7, 0.42, 34], [1.14, 0.42, 40], [2.3, 0.45, 30]]) }), giu: true }],
}, [[0.05, 'gio'], [0.72, 'nhay'], [1.16, 'nhay'], [1.5, 'chim']], [[0.05, 'Khủng long muốn thả diều thật cao']]);

// ----- Trang 13: ba chuyện khó -----
const CU_KEO = [[2.95, 3.4], [3.55, 4.15]]; // hai lần khủng long kéo dây
const dangKeo = (t) => CU_KEO.reduce((m, [a, b]) => Math.max(m, em(doan(t, a, a + 0.18)) * (1 - em(doan(t, b - 0.06, b)))), 0);
const LAC_MAC = [[2.25, 30], [3.4, -14], [4.15, -24]];
CANH.mac_cay = canh(5.4, {
  quay: quayTheo([[1.1, QUAY], [2.3, [890, 520, 1.05]], [4.3, [890, 520, 1.05]], [5.3, [905, 540, 1.14]]]),
  lac: (t) => rung(t, LAC_MAC) + moc(t, [[1, 0], [1.6, -24], [2.25, -10]]) + 13 * dangKeo(t),
  dieu: (t) => {
    if (t < 1.15) return dieuBay(t);
    const dich = dieuMac(t, rung(t, LAC_MAC) + 13 * dangKeo(t), [16 * dangKeo(t), 12 * dangKeo(t) + 0.4 * rung(t, LAC_MAC)]);
    if (t >= 2.25) return dich;
    const p = vao(doan(t, 1.15, 2.25)) * 0.65 + doan(t, 1.15, 2.25) * 0.35;
    const tu = dieuBay(1.15);
    return { x: cong(tu.x, 1120, dich.x, p), y: cong(tu.y, 190, dich.y, p), goc: noi(tu.goc, dich.goc, p) - 0.75 * Math.sin(p * Math.PI) - 0.3 * Math.sin(p * TAU * 2) * (1 - p) };
  },
  trung: (t) => moc(t, [[1.2, 8], [1.9, 60], [2.8, 120], [2.98, 0], [3.38, 0], [3.5, 70], [3.62, 0], [4.12, 0], [4.35, 130]]),
  ds_vai: (t) => [{
    ...dienVien(t, {
      dang: [[0, 'kl_cam'], [1.35, 'kl_hoang'], [2.86, 'kl_keo'], [4.18, 'kl_hoang'], [4.62, 'kl_buon', -1]],
      x: () => moc(t, [[1.35, TRAI], [1.75, 885], [2.35, 885], [2.72, PHAI], [2.95, PHAI], [3.2, PHAI + 16], [3.45, PHAI], [3.9, PHAI + 26], [4.15, PHAI + 20], [4.4, PHAI + 6]]),
      y: () => DAT - nhay(t, [[1.35, 0.4, 46], [2.35, 0.37, 40], [4.16, 0.24, 22]]),
      xoay: () => 0.12 * dangKeo(t),
    }),
    giu: true,
  }],
  truoc: (ctx, t) => {
    vetGio(ctx, t, 0.9, 2.5);
    laRoi(ctx, t, 2.25, 9, TAN_CAY);
    laRoi(ctx, t, 4.12, 4, TAN_CAY);
  },
}, [[0.85, 'gio'], [1.36, 'bup'], [2.22, 'la'], [2.95, 'day_cang'], [3.55, 'day_cang'], [4.14, 'la'], [4.6, 'buon']],
[[0.05, 'Khủng long muốn thả diều thật cao'], [2.35, 'nhưng diều mắc trên ngọn cây']]);

const OM = 2.2; // giây khủng long ôm được diều vào lòng
CANH.mua = canh(5.4, {
  quay: quayTheo([[1.8, QUAY], [4.8, [830, 580, 1.16]]]),
  lac: (t) => moc(t, [[0.8, 0], [1.5, -16], [2.6, -8]]) + 5 * Math.sin(t * 5) * doan(t, 1.2, 2),
  toi: (t) => em(doan(t, 0.7, 1.9)),
  manh_mua: (t) => em(doan(t, 1.5, 2.8)),
  dieu: (t) => {
    if (t < 1.3) return dieuBay(t);
    if (t >= OM) return null;
    const tu = dieuBay(1.3);
    const p = vao(doan(t, 1.3, OM));
    return { x: cong(tu.x, 1180, TRAI + 34, p), y: cong(tu.y, 420, DAT - 190, p), goc: noi(tu.goc, 0.1, p) + 0.25 * Math.sin(t * 13) * (1 - p) };
  },
  trung: () => 6,
  ds_vai: (t) => [{
    ...dienVien(t, {
      dang: [[0, 'kl_cam'], [1.36, 'kl_hoang', -1], [1.68, 'kl_keo', -1], [OM, 'kl_om']],
      x: () => TRAI + (t > 2.9 ? 2.2 * Math.sin(t * 34) * (0.5 + 0.5 * Math.sin(t * 2.2)) : 0), // run vì lạnh
      y: () => DAT - nhay(t, [[1.36, 0.3, 26]]),
      ep: () => 0.035 * em(doan(t, 2.6, 3.4)),
    }),
    giu: true,
  }],
  xa: (ctx, t) => {
    const p = em(doan(t, 0.6, 1.9));
    for (const [x, y, rong, tu] of [[360, 330, 640, -700], [1330, 340, 620, 800], [860, 360, 780, 900]]) {
      const cao = (rong * 272) / 444;
      ctx.globalAlpha = p;
      ctx.drawImage(hinh('may_mua'), x - rong / 2 + tu * (1 - p) + 8 * Math.sin(t * 0.7 + x), y - cao, rong, cao);
    }
    ctx.globalAlpha = 1;
  },
  truoc: (ctx, t) => {
    const chop = doan(t, 1.28, 1.33) * (1 - doan(t, 1.33, 1.62)); // một tia chớp duy nhất, sáng vừa
    if (!chop || itChuyenDong()) return;
    ctx.fillStyle = `rgba(255, 255, 255, ${0.42 * chop})`;
    ctx.fillRect(0, 0, ...VUON);
  },
}, [[0.7, 'gio'], [1.3, 'sam'], [1.38, 'bup'], [1.6, 'mua'], [OM, 'dap'], [3.4, 'buon']],
[[0.05, 'Khủng long muốn thả diều thật cao'], [2.1, 'nhưng trời đổ mưa to']]);

CANH.ban_moi = canh(5.4, {
  quay: quayTheo([[0.6, QUAY], [2.2, [960, 560, 1.06]]]),
  dieu: dieuBay,
  trung: () => 8,
  ds_vai: (t) => {
    const dang_di = t < 1.95;
    return [
      { ...dienVien(t, {
        dang: [[0, 'kl_cam'], [1.7, 'kl_vay'], [4.9, 'kl_cam']],
        x: () => TRAI - 40 * em(doan(t, 0.6, 1.4)),
        y: () => DAT - nhay(t, [[1.7, 0.36, 40], [2.9, 0.4, 44], [3.35, 0.4, 44], [4.2, 0.4, 30]]),
      }), giu: true },
      dienVien(t, {
        dang: [[0, 'ban_di'], [1.95, 'ban_vay']],
        tl: TL_BAN,
        x: () => moc(t, [[0.45, 1720], [1.95, 1215, ra]]),
        y: () => DAT - (dang_di ? 16 * Math.abs(Math.sin(t * 9)) : nhay(t, [[2.95, 0.4, 40], [3.4, 0.4, 40]])),
        xoay: () => (dang_di ? 0.035 * Math.sin(t * 9) : 0.03 * Math.sin(t * 9) * (1 - doan(t, 2.8, 3))),
      }),
    ];
  },
}, [[0.5, 'dap'], [0.85, 'dap'], [1.2, 'dap'], [1.55, 'dap'], [1.72, 'nhay'], [2.0, 'vui'], [2.92, 'nhay'], [3.36, 'nhay']],
[[0.05, 'Khủng long muốn thả diều thật cao'], [2.0, 'nhưng bạn ấy gặp một bạn mới']]);

// ----- Trang 17: ba gợi ý của AI -----
const buonNhin = (t, them = {}) => dienVien(t, { dang: [BUON], x: () => PHAI, ...them });
// Con diều thoát khỏi cành lúc s, lượn xuống một chút rồi bay vút lên cao, tới nơi lúc s2.
const dieuThoat = (t, s, s2, lac = 0) => {
  if (t < s) return dieuMac(t, lac);
  const tu = dieuMac(s, 0);
  const den = dieuBay(t);
  const p = em(doan(t, s, s2));
  return { x: cong(tu.x, 1010, den.x, p), y: cong(tu.y, 660, den.y, p), goc: noi(tu.goc, den.goc, p) - 0.5 * Math.sin(p * Math.PI * 2) * (1 - p) };
};

const GIAT = [1.95, 2.35, 2.75]; // chim giật dây ba lần
CANH.chim = canh(5.6, {
  quay: quayTheo([[0.6, QUAY], [1.8, [860, 480, 1.12]], [2.9, [860, 480, 1.12]], [4.2, QUAY]]),
  lac: (t) => rung(t, [[1.72, 9], ...GIAT.map((s) => [s, 11]), [3.05, -20]]),
  dieu: (t) => dieuThoat(t, 3.05, 4.4, rung(t, GIAT.map((s) => [s + 0.05, 26, 4]))),
  trung: (t) => moc(t, [[3.05, 130], [4.2, 8]]),
  ds_vai: (t) => {
    const kl = { ...dienVien(t, {
      dang: [BUON, [0.3, 'kl_reo', -1], [1.7, 'kl_hoang'], [3.12, 'kl_reo'], [4.1, 'kl_cam']],
      x: () => moc(t, [[3.2, PHAI], [3.62, 930], [4.02, 870]]),
      y: () => DAT - nhay(t, [[0.32, 0.34, 40], [0.72, 0.34, 40], [3.2, 0.4, 62], [3.62, 0.4, 50], [4.8, 0.42, 34]]),
    }), giu: true };
    const dau = t >= 1.72 && t < 3.12;
    const [x1, y1] = [MAC.x - 128, MAC.y + 34]; // chỗ chim đậu trên cành, sát con diều
    const giat = GIAT.reduce((m, s) => m + Math.exp(-7 * Math.max(0, t - s)) * (t >= s ? 1 : 0), 0);
    const chim = dau
      ? { ten: 'chim_keo', lat: 1, x: x1 - 10 * giat, y: y1, xoay: -0.2 * giat, tl: TL_CHIM, ep: 0.05 * giat, bong: false }
      : t < 1.72
        ? { ten: nhip(t, 0.11, 'chim_len', 'chim_xuong'), lat: -1, x: cong(1680, 1200, x1, ra(doan(t, 0.7, 1.72))), y: cong(120, 40, y1, em(doan(t, 0.7, 1.72))) + 8 * Math.sin(t * 28),
          xoay: 0.12, tl: TL_CHIM, ep: 0, bong: false }
        : { ten: nhip(t, 0.12, 'chim_len', 'chim_xuong'), lat: 1, x: cong(x1, 980, 1330, em(doan(t, 3.12, 4.5))) + 14 * Math.sin(t * 1.6), y: cong(y1, 210, 560, em(doan(t, 3.12, 4.5))) + 12 * Math.sin(t * 3.1),
          xoay: -0.08, tl: TL_CHIM, ep: 0, bong: false };
    return [kl, chim];
  },
  dieu_truoc: false,
  truoc: (ctx, t) => {
    GIAT.forEach((s) => laRoi(ctx, t, s, 2, TAN_CAY));
    laRoi(ctx, t, 3.05, 5, TAN_CAY);
    noSao(ctx, t, 3.05, [MAC.x, MAC.y], 12, 150);
  },
}, [[0.32, 'bup'], [0.7, 'chim'], [1.0, 'vo_canh'], [1.72, 'la'], ...GIAT.map((s) => [s, 'day_cang']), [3.05, 'bup'], [3.1, 'vut'], [3.25, 'vui'], [3.3, 'vo_canh'], [4.6, 'chim']],
[[0.05, 'thế là chim bay lên gỡ diều giúp']]);

// Hoá siêu nhân: lún xuống, sao xoay quanh, bật lên thành siêu nhân lúc 1,0 giây.
const HOA = 1;
const hoaSao = (ctx, t) => {
  const p = doan(t, 0.45, HOA);
  if (p > 0 && p < 1) {
    for (let i = 0; i < 9; i += 1) {
      const goc = t * 9 + (i * TAU) / 9;
      const xa = 190 * (1 - 0.55 * p);
      saoBon(ctx, PHAI + Math.cos(goc) * xa, DAT - 40 - ((i * 47 + t * 520) % 330), 17, i % 2 ? '#FFD166' : '#FFFFFF');
    }
  }
  noSao(ctx, t, HOA, [PHAI, DAT - 200], 18, 270, 0.9);
};
// Siêu nhân bay vút ra khỏi công viên: vị trí lúc t.
const bayVut = (t) => {
  const p = vao(doan(t, 1.72, 2.75));
  return [cong(PHAI, 1080, 1900, p), cong(DAT - 60, 430, 60, p), p];
};
CANH.sieu = canh(5.2, {
  quay: quayTheo([[1.6, QUAY], [2.4, [960, 500, 1]], [2.9, [960, 500, 1]], [4.2, [830, 390, 1.42]]]),
  lac: (t) => rung(t, [[1.95, 26, 1.8]]),
  dieu: (t) => dieuMac(t, rung(t, [[1.95, 34, 1.6]])),
  trung: (t) => moc(t, [[0.4, 130], [0.6, 150]]),
  co_day: (t) => t < 0.55,
  ds_vai: (t) => {
    if (t >= 3) return [];
    const [x, y, p] = bayVut(t);
    const bay = t >= 1.72;
    return [{ ...dienVien(t, {
      dang: [BUON, [HOA, 'kl_sieu', -1], [1.72, 'kl_bay']],
      x: () => x,
      y: () => (bay ? y : DAT - nhay(t, [[HOA, 0.4, 56]])),
      xoay: () => (bay ? -0.5 + 0.35 * p : 0),
      ep: () => 0.16 * em(doan(t, 0.45, 0.9)) * (1 - doan(t, HOA - 0.06, HOA)) + 0.2 * em(doan(t, 1.46, 1.66)) * (1 - doan(t, 1.68, 1.72)),
      bong: t < 2.1,
    }), giu: true }];
  },
  sau: (ctx, t) => { // vệt bay: ba nét đi qua đúng những chỗ siêu nhân vừa bay qua, càng xa càng mờ
    if (t < 1.84 || t > 3.1) return;
    ctx.lineCap = 'round';
    for (const [lech, day_net] of [[-46, 7], [-6, 10], [34, 6]]) {
      for (let k = 1; k <= 12; k += 1) {
        const [a, b] = [bayVut(t - 0.05 - k * 0.03), bayVut(t - 0.05 - (k + 1) * 0.03)];
        ctx.strokeStyle = `rgba(255, 255, 255, ${0.75 * (1 - k / 13)})`;
        ctx.lineWidth = day_net * (1 - k / 18);
        ctx.beginPath();
        ctx.moveTo(a[0] + lech * 0.8, a[1] - 60 + lech);
        ctx.lineTo(b[0] + lech * 0.8, b[1] - 60 + lech);
        ctx.stroke();
      }
    }
  },
  truoc: (ctx, t) => {
    hoaSao(ctx, t);
    bui(ctx, t, 1.72, 10, [PHAI, DAT, 150]);
    laRoi(ctx, t, 1.95, 4, TAN_CAY);
    laRoi(ctx, t, 3.35, 1, [MAC.x + 40, MAC.y + 40, 40], 1.5);
  },
}, [[0.45, 'bien_hinh'], [1.0, 'nhay'], [1.72, 'vut'], [2.7, 'gio'], [3.4, 'roi'], [4.1, 'buon']],
[[0.05, 'thế là khủng long hoá siêu nhân, bay ra khỏi công viên']]);

const HUC = { chay: 0.5, khuat: 1.35, lao: 1.95, cham: 2.45, nga: 3.55, roi: 3.9, cham_dat: 4.25 };
const CHO_HUC = 262; // chỗ khủng long đứng lúc đầu chạm thân cây
const DIEU_NAM = { x: 985, y: DAT + 20, goc: 1.25, nam: 1 }; // con diều nằm trên cỏ sau khi cây đổ
// Cây nghiêng dần: kẽo kẹt, chưa chịu đổ, rồi đổ nhanh, chạm đất thì nảy một cái.
const nghieng = (t) => {
  if (t < HUC.nga) return moc(t, [[2.95, 0], [3.15, 0.055], [3.3, 0.03], [HUC.nga, 0.1]]);
  if (t < HUC.cham_dat) return noi(0.1, Math.PI / 2, vao(doan(t, HUC.nga, HUC.cham_dat)));
  return Math.PI / 2 - nhay(t, [[HUC.cham_dat, 0.3, 0.05]]);
};
// Con diều lúc còn dính ở đầu cành của cái cây đang nghiêng.
const theoCay = (t) => {
  const g = nghieng(t);
  const [dx, dy] = [MAC.x - GOC_CAY[0], MAC.y - GOC_CAY[1]];
  return { x: GOC_CAY[0] + dx * Math.cos(g) - dy * Math.sin(g), y: GOC_CAY[1] + dx * Math.sin(g) + dy * Math.cos(g), goc: MAC.goc + g };
};
CANH.huc = canh(6.4, {
  quay: quayTheo([[0.6, QUAY], [1.5, LIA_TRAI], [HUC.cham, LIA_TRAI], [2.8, [560, 570, 1.08]], [3.5, [560, 570, 1.08]], [4.1, LIA_TRAI]]),
  rung_may: [[HUC.cham, 20, 7], [HUC.cham_dat, 26, 6]],
  lac: (t) => rung(t, [[HUC.cham, 46, 2.2]]),
  nga: nghieng,
  dieu: (t) => {
    if (t < 2.95) return dieuMac(t, rung(t, [[HUC.cham, 46, 2.2]]));
    if (t < HUC.roi) return theoCay(t);
    const tu = theoCay(HUC.roi);
    const p = doan(t, HUC.roi, 4.85);
    return { x: noi(tu.x, DIEU_NAM.x, ra(p)), y: noi(tu.y, DIEU_NAM.y, nay(p)), goc: noi(tu.goc, DIEU_NAM.goc, em(p)), nam: em(doan(p, 0.3, 0.6)) };
  },
  co_day: () => false,
  ds_vai: (t) => {
    if (t >= HUC.khuat && t < HUC.lao) return [];
    if (t < HUC.khuat) {
      const chay = t >= HUC.chay;
      return [dienVien(t, {
        dang: chay ? [[0, nhip(t - HUC.chay, 0.1, 'kl_chay_1', 'kl_chay_2'), -1]] : [BUON, [0.24, 'kl_keo']],
        x: () => (chay ? noi(PHAI, -230, vao(doan(t, HUC.chay, HUC.khuat)) * 0.4 + doan(t, HUC.chay, HUC.khuat) * 0.6) : PHAI + 14 * em(doan(t, 0.3, 0.48))),
        y: () => DAT - (chay ? 16 * Math.abs(Math.sin((t - HUC.chay) * 15.7)) : 0),
      })];
    }
    const [lao, cham] = [HUC.lao, HUC.cham];
    if (t < cham) {
      return [dienVien(t, { dang: [[0, 'kl_huc']], x: () => noi(-330, CHO_HUC, doan(t, lao, cham)), y: () => DAT - 12 * Math.abs(Math.sin((t - lao) * 20)), xoay: () => 0.04 * Math.sin(t * 40) })];
    }
    return [dienVien(t, {
      dang: [[0, 'kl_huc'], [cham + 0.1, 'kl_choang'], [4.85, 'kl_nguong']],
      x: () => moc(t, [[cham, CHO_HUC], [cham + 0.38, 190, ra]]),
      y: () => DAT - nhay(t, [[cham + 0.05, 0.34, 64]]),
      xoay: () => (t < cham + 0.1 ? 0 : 0.05 * Math.sin(t * 3.2) * (1 - doan(t, 4.5, 4.85))),
    })];
  },
  truoc: (ctx, t) => {
    bui(ctx, t, HUC.chay, 8, [PHAI, DAT, 90]);
    if (t > HUC.khuat && t < HUC.lao + 0.2) bui(ctx, t, HUC.khuat + 0.12, 9, [30, DAT, 90], 0.9, 0.6);
    for (let i = 0; i < 5; i += 1) bui(ctx, t, HUC.lao + i * 0.1, 4, [noi(-330, CHO_HUC, i / 5) - 40, DAT, 50], 0.7, 0.5);
    noSao(ctx, t, HUC.cham, [400, 610], 13, 210, 0.6);
    laRoi(ctx, t, HUC.cham, 20, [560, 230, 620]);
    saoChoang(ctx, t, HUC.cham + 0.45, 4.8, [195, DAT - 350]);
    bui(ctx, t, HUC.cham_dat, 22, [780, DAT - 30, 420], 1.7, 1.1);
    laRoi(ctx, t, HUC.roi, 14, [820, 330, 560]);
  },
  dieu_truoc: true,
}, [[0.24, 'bup'], [HUC.chay, 'chay'], [HUC.lao, 'chay'], [HUC.cham, 'ram'], [HUC.cham + 0.02, 'la'], [2.75, 'chong_mat'], [2.95, 'ken_ket'], [3.45, 'cay_do'], [4.62, 'dap'], [4.95, 'buon']],
[[0.05, 'thế là khủng long húc đổ cây']]);

// ----- Khi trẻ bấm Đổi: một cách sửa của từng gợi ý -----
const BAN_X = 1015; // bạn cổ dài đứng đây, lùi về sau một chút, thì miệng vừa tới dây diều
const SAN_BAN = DAT - 34;
CANH.doi_chim = canh(5.6, {
  quay: quayTheo([[0.5, QUAY], [2.2, [900, 520, 1.08]], [3.2, [900, 520, 1.08]], [4.4, QUAY]]),
  lac: (t) => rung(t, [[2.5, 12], [2.95, 12], [3.25, -18]]),
  dieu: (t) => dieuThoat(t, 3.25, 4.6, rung(t, [[2.5, 26, 4], [2.95, 26, 4]])),
  trung: (t) => moc(t, [[0.4, 130], [1.2, 90], [3.25, 90], [4.4, 8]]),
  ds_vai: (t) => {
    const di = t < 2;
    const keo = doan(t, 2.45, 2.55) * (1 - doan(t, 2.7, 2.8)) + doan(t, 2.9, 3) * (1 - doan(t, 3.2, 3.3));
    return [
      dienVien(t, {
        dang: [[0, 'ban_di'], [2, 'ban_vuon'], [3.5, 'ban_vay']],
        tl: TL_BAN,
        san: SAN_BAN,
        x: () => moc(t, [[0.5, 1720], [2, BAN_X, ra], [3.5, BAN_X], [3.9, BAN_X + 90]]) + 12 * keo,
        y: () => SAN_BAN - (di ? 14 * Math.abs(Math.sin(t * 9)) : nhay(t, [[3.6, 0.38, 36], [4.3, 0.4, 30]])),
        xoay: () => (di ? 0.03 * Math.sin(t * 9) : 0.05 * keo),
      }),
      { ...dienVien(t, {
        dang: [BUON, [0.35, 'kl_vay'], [1.5, 'kl_hoang', -1], [3.3, 'kl_reo'], [4.3, 'kl_cam']],
        x: () => moc(t, [[0.4, PHAI], [1.25, 662], [3.4, 662]]),
        y: () => DAT - nhay(t, [[0.4, 0.4, 40], [0.82, 0.4, 40], [3.35, 0.4, 56], [3.8, 0.4, 46]]),
      }), giu: true },
    ];
  },
  truoc: (ctx, t) => {
    laRoi(ctx, t, 2.5, 3, TAN_CAY);
    laRoi(ctx, t, 3.25, 5, TAN_CAY);
    noSao(ctx, t, 3.25, [MAC.x, MAC.y], 12, 150);
  },
}, [[0.36, 'bup'], [0.7, 'dap'], [1.05, 'dap'], [1.4, 'dap'], [1.75, 'dap'], [2.5, 'day_cang'], [2.95, 'day_cang'], [3.25, 'bup'], [3.3, 'vut'], [3.45, 'vui']],
[[0.05, 'thế là bạn cổ dài với lấy diều giúp']]);

CANH.doi_sieu = canh(5.4, {
  quay: quayTheo([[1.5, QUAY], [2.2, [900, 480, 1.1]], [2.8, [900, 480, 1.1]], [4, QUAY]]),
  lac: (t) => rung(t, [[2.25, 16], [2.7, -20]]),
  dieu: (t) => dieuThoat(t, 2.7, 4.3, rung(t, [[2.25, 30, 4]])),
  trung: (t) => moc(t, [[0.4, 130], [2.7, 40], [4, 8]]),
  co_day: (t) => t < 0.55 || t > 2.25,
  ds_vai: (t) => {
    const bay = t >= 1.6 && t < 3.5;
    const x = moc(t, [[1.6, PHAI], [2.2, 1010, ra], [2.75, 1010], [3.5, 900]]);
    const y = moc(t, [[1.6, DAT - 40], [2.2, 470, ra], [2.75, 470], [3.5, DAT, vao]]);
    return [{ ...dienVien(t, {
      dang: [BUON, [HOA, 'kl_sieu', -1], [1.6, 'kl_bay', -1], [3.5, 'kl_sieu', -1]],
      x: () => (t < 1.6 ? PHAI : x),
      y: () => (bay ? y + 8 * Math.sin(t * 6) : DAT - nhay(t, [[HOA, 0.4, 56], [4.3, 0.42, 40]])),
      xoay: () => (bay ? moc(t, [[1.6, 0.5], [2.2, 0.05], [2.75, 0.05], [3.5, 0.3]]) : 0),
      ep: () => 0.16 * em(doan(t, 0.45, 0.9)) * (1 - doan(t, HOA - 0.06, HOA)) + 0.18 * em(doan(t, 1.36, 1.54)) * (1 - doan(t, 1.56, 1.6)),
    }), giu: true }];
  },
  truoc: (ctx, t) => {
    hoaSao(ctx, t);
    bui(ctx, t, 1.6, 8, [PHAI, DAT, 130]);
    bui(ctx, t, 3.5, 8, [900, DAT, 130]);
    laRoi(ctx, t, 2.7, 5, TAN_CAY);
    noSao(ctx, t, 2.7, [MAC.x, MAC.y], 12, 150);
  },
}, [[0.45, 'bien_hinh'], [1.0, 'nhay'], [1.6, 'vut'], [2.25, 'day_cang'], [2.7, 'bup'], [2.72, 'la'], [3.5, 'dap'], [3.7, 'vui']],
[[0.05, 'thế là khủng long hoá siêu nhân, gỡ được diều']]);

const DAY_CAY = [1.25, 1.7, 2.15]; // ba lần rung nhẹ
CANH.doi_huc = canh(5.8, {
  quay: quayTheo([[0.4, QUAY], [1.4, [800, 540, 1.1]], [2.5, [800, 540, 1.1]], [4, QUAY]]),
  lac: (t) => rung(t, DAY_CAY.map((s) => [s, 22, 3.6])),
  dieu: (t) => {
    if (t < 2.5) return dieuMac(t, rung(t, DAY_CAY.map((s) => [s, 30, 3])), [10 * doan(t, 1.7, 2.5), 26 * em(doan(t, 1.7, 2.5))]);
    const tu = { x: MAC.x + 10, y: MAC.y + 26 };
    if (t < 3.5) { // đung đưa rơi xuống như chiếc lá, vào tay khủng long
      const p = doan(t, 2.5, 3.5);
      return { x: noi(tu.x, 838, p) + 62 * Math.sin(p * TAU) * (1 - p * 0.6), y: noi(tu.y, DAT - 250, p), goc: MAC.goc * (1 - p) + 0.5 * Math.sin(p * TAU + 0.4) };
    }
    const p = em(doan(t, 3.7, 4.9));
    const den = dieuBay(t);
    return { x: cong(838, 900, den.x, p), y: cong(DAT - 250, 420, den.y, p), goc: noi(0.2, den.goc, p) };
  },
  trung: (t) => moc(t, [[0.5, 130], [1.2, 150], [3.4, 20], [3.6, 0], [4.8, 8]]),
  co_day: (t) => t < 0.9 || t > 3.4,
  ds_vai: (t) => {
    const di = t >= 0.4 && t < 1.12;
    const day_tay = DAY_CAY.reduce((m, s) => m + Math.exp(-8 * Math.max(0, t - s)) * (t >= s ? 1 : 0), 0);
    return [{ ...dienVien(t, {
      dang: di ? [[0, nhip(t - 0.4, 0.14, 'kl_chay_1', 'kl_chay_2'), -1]] : t < 0.4 ? [BUON] : [[0, 'kl_rung'], [2.62, 'kl_reo'], [3.7, 'kl_cam']],
      x: () => moc(t, [[0.4, PHAI], [1.12, 684], [2.62, 684], [3.2, 712]]) - 7 * day_tay,
      y: () => DAT - (di ? 12 * Math.abs(Math.sin((t - 0.4) * 11)) : nhay(t, [[2.7, 0.36, 30], [4.3, 0.42, 40]])),
      xoay: () => -0.03 * day_tay,
    }), giu: true }];
  },
  truoc: (ctx, t) => {
    DAY_CAY.forEach((s) => laRoi(ctx, t, s, 2, [640, 260, 460]));
    noSao(ctx, t, 3.72, [838, DAT - 250], 10, 130);
  },
}, [[0.4, 'dap'], [0.68, 'dap'], [0.96, 'dap'], ...DAY_CAY.map((s) => [s, 'la']), [2.5, 'bup'], [2.55, 'roi'], [3.5, 'dap'], [3.75, 'vui'], [3.8, 'vut']],
[[0.05, 'thế là khủng long rung nhẹ cành cho diều rơi']]);

// ----- Đoạn kết của phim, theo cách đã chọn -----
const cungTha = (them) => ({
  quay: quayTheo([[0, QUAY], [3.2, [980, 520, 1.06]]]),
  dieu: dieuBay,
  trung: (t) => 10 + 6 * Math.sin(t * 1.4),
  ...them,
});
const klTha = (t, x = 870, dang = [[0, 'kl_cam']]) => ({ ...dienVien(t, { dang, x: () => x, y: () => DAT - nhay(t, [[0.5, 0.42, 40], [0.94, 0.42, 46], [2.2, 0.44, 40]]) }), giu: true });
CANH.ket_chim = canh(3.6, cungTha({
  ds_vai: (t) => [klTha(t), {
    ten: nhip(t, 0.12, 'chim_len', 'chim_xuong'), lat: 1, x: 1290 + 70 * Math.cos(t * 1.9), y: 560 + 46 * Math.sin(t * 3.8), xoay: -0.08, tl: TL_CHIM, ep: 0, bong: false,
  }],
}), [[0.05, 'chim'], [0.5, 'vui'], [0.52, 'nhay'], [0.96, 'nhay'], [2, 'chim']], [[0.05, 'cuối cùng hai bạn cùng thả diều']]);
CANH.ket_doi_chim = canh(3.6, cungTha({
  ds_vai: (t) => [klTha(t, 760), dienVien(t, {
    dang: [[0, 'ban_vay']], tl: TL_BAN, x: () => 1160, y: () => DAT - nhay(t, [[0.62, 0.42, 40], [1.06, 0.42, 40], [2.3, 0.44, 34]]), xoay: () => 0.025 * Math.sin(t * 6),
  })],
}), [[0.05, 'gio'], [0.5, 'vui'], [0.52, 'nhay'], [0.96, 'nhay']], [[0.05, 'cuối cùng hai bạn cùng thả diều']]);
CANH.ket_doi_sieu = canh(3.6, cungTha({ ds_vai: (t) => [klTha(t, 900, [[0, 'kl_sieu', -1]])] }),
  [[0.05, 'gio'], [0.5, 'vui'], [0.52, 'nhay'], [0.96, 'nhay']], [[0.05, 'cuối cùng diều lại bay thật cao']]);
CANH.ket_doi_huc = canh(3.6, cungTha({ ds_vai: (t) => [klTha(t, 760)] }),
  [[0.05, 'gio'], [0.5, 'vui'], [0.52, 'nhay'], [0.96, 'nhay']], [[0.05, 'cuối cùng cây vẫn đứng, diều lại bay']]);
CANH.ket_sieu = canh(3.6, {
  quay: quayTheo([[0, QUAY], [3.2, [830, 400, 1.36]]]),
  lac: (t) => rung(t, [[0.3, 10, 1.2]]),
  dieu: (t) => dieuMac(t, rung(t, [[0.3, 18, 1]])),
  truoc: (ctx, t) => { vetGio(ctx, t, 0.1, 1.8, -1, [300, 640]); laRoi(ctx, t, 1.4, 1, [MAC.x + 40, MAC.y + 40, 40], 1.6); },
}, [[0.05, 'gio'], [1.9, 'buon']], [[0.05, 'cuối cùng diều vẫn mắc trên cây']]);
CANH.ket_huc = canh(3.6, {
  quay: quayTheo([[0, LIA_TRAI], [3.2, [640, 600, 1.1]]]),
  nga: () => Math.PI / 2,
  dieu: () => DIEU_NAM,
  co_day: () => false,
  dieu_truoc: true,
  ds_vai: (t) => [dienVien(t, { dang: [[0, 'kl_nguong'], [1.9, 'kl_buon']], x: () => 190 })],
  truoc: (ctx, t) => laRoi(ctx, t + 9, 0, 16, [760, 380, 760]),
}, [[0.1, 'buon']], [[0.05, 'cuối cùng có diều, nhưng cây không còn']]);

// Lấy một đoạn của cảnh, từ giây tu tới hết.
export const catCanh = (c, tu) => ({
  dai: c.dai - tu,
  ve: (ctx, t) => c.ve(ctx, t + tu),
  tieng: c.tieng.filter(([s]) => s >= tu).map(([s, ten]) => [s - tu, ten]),
  loi: c.loi,
});

// Bốn đoạn phim của lớp theo cách giải quyết đã chọn: chọn 'chim', 'doi_sieu'… thì đoạn kết là 'ket_chim', 'ket_doi_sieu'…
export const phimLop = (cach) => [CANH.muon, catCanh(CANH.mac_cay, 1), CANH[cach], CANH[`ket_${cach}`]];
