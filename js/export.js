// Vẽ một tấm PNG gọn cho bài làm của một hoạt động: tiêu đề, biệt danh, ngày, chữ và tranh.
// Đo trước chiều cao (lượt 1) rồi mới vẽ thật (lượt 2).
import { TANG, PHAN, AVATAR, KHOA_PHIM, tenTang } from './content.js';
import { lay, layAnh, coAnh } from './db.js';
import { ngayHomNay, veBieuTuong } from './ui.js';
import { dich, dieuMuon } from './dich.js';
import { khoaKhoi } from './tien_do.js';
import { cauKhung } from './buoi2.js';
import { soCanh, caoTrao, nvCoTen, nvChinh, canhCua, noiSo, cauGioiThieu } from './buoi3.js';

const W = 1200;
const LE = 48; // lề ngoài
const DEM = 32; // đệm trong thẻ
const KEM = '#FFF7E8';
const THAN = '#102A43';
const MO = '#5B6B7C';
const CAM_DAM = '#C2410C';
const VIEN = '#EBDCC3';
const TIEU_DE = '"Nunito Black", system-ui, sans-serif';
const DAM = '"Nunito ExtraBold", system-ui, sans-serif';
const THUONG = '-apple-system, "Segoe UI", Roboto, sans-serif';

// Tên tệp: chữ thường không dấu, nối bằng gạch ngang.
export const tenGach = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

async function napHinh(src) {
  try {
    const img = new Image();
    img.src = src;
    await img.decode();
    return img;
  } catch {
    return null;
  }
}

async function napBlob(khoa) {
  if (!coAnh(khoa)) return null;
  const bg = await layAnh(khoa);
  if (!bg?.blob) return null;
  const url = URL.createObjectURL(bg.blob);
  try {
    return await napHinh(url);
  } finally {
    URL.revokeObjectURL(url);
  }
}

// Chia chữ thành dòng vừa bề rộng (giữ xuống dòng của em; từ quá dài thì bẻ theo ký tự).
export function chiaDong(ctx, chu, rong) {
  const ra = [];
  for (const doan of String(chu).split('\n')) {
    let dong = '';
    for (const tu of doan.split(' ')) {
      let t = tu;
      while (ctx.measureText(t).width > rong && t.length > 1) {
        let n = t.length - 1;
        while (n > 1 && ctx.measureText(t.slice(0, n)).width > rong) n -= 1;
        if (dong) { ra.push(dong); dong = ''; }
        ra.push(t.slice(0, n));
        t = t.slice(n);
      }
      const thu = dong ? `${dong} ${t}` : t;
      if (ctx.measureText(thu).width <= rong) dong = thu;
      else { ra.push(dong); dong = t; }
    }
    ra.push(dong);
  }
  return ra;
}

// Cắt chữ cho vừa một dòng, thêm dấu ba chấm nếu dài.
function catChu(ctx, chu, rong) {
  if (ctx.measureText(chu).width <= rong) return chu;
  let t = chu;
  while (t.length > 1 && ctx.measureText(`${t}…`).width > rong) t = t.slice(0, -1);
  return `${t}…`;
}

function hop(ctx, x, y, w, hh, r) {
  ctx.beginPath();
  ctx.roundRect ? ctx.roundRect(x, y, w, hh, r) : ctx.rect(x, y, w, hh);
}

function vien(ctx, x, y, w, hh) {
  ctx.strokeStyle = VIEN;
  ctx.lineWidth = 3;
  hop(ctx, x, y, w, hh, 18);
  ctx.stroke();
}

// Ảnh phủ kín ô (cắt bớt mép) — tranh vẽ, khung truyện.
function anhVua(ctx, img, x, y, w, hh) {
  const tl = Math.max(w / img.naturalWidth, hh / img.naturalHeight);
  const sw = w / tl;
  const sh = hh / tl;
  ctx.save();
  hop(ctx, x, y, w, hh, 18);
  ctx.clip();
  ctx.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) / 2, sw, sh, x, y, w, hh);
  ctx.restore();
  vien(ctx, x, y, w, hh);
}

// Ảnh nằm trọn trong ô (không cắt) — ảnh chụp cả tờ phiếu.
function anhChua(ctx, img, x, y, w, hh) {
  ctx.fillStyle = KEM;
  hop(ctx, x, y, w, hh, 18);
  ctx.fill();
  const tl = Math.min(w / img.naturalWidth, hh / img.naturalHeight);
  const dw = img.naturalWidth * tl;
  const dh = img.naturalHeight * tl;
  ctx.drawImage(img, x + (w - dw) / 2, y + (hh - dh) / 2, dw, dh);
  vien(ctx, x, y, w, hh);
}

// Nhãn màu (tầng, phần, vai), có thể kèm biểu tượng. Trả về bề ngang.
function chip(ctx, ve, x, y, { chu: nhan, nen, mau, icon }) {
  const chu = dich(nhan);
  ctx.font = `26px ${DAM}`;
  const w = ctx.measureText(chu).width + (icon ? 72 : 40);
  if (ve) {
    ctx.fillStyle = nen;
    hop(ctx, x, y, w, 46, 23);
    ctx.fill();
    if (icon) veBieuTuong(ctx, icon, x + 14, y + 8, 30, mau);
    ctx.fillStyle = mau;
    ctx.textBaseline = 'middle';
    ctx.fillText(chu, x + (icon ? 52 : 20), y + 24);
    ctx.textBaseline = 'alphabetic';
  }
  return w;
}

const nhanTang = (t) => ({ chu: tenTang(t), nen: TANG[t].nen, mau: TANG[t].chu, icon: TANG[t].icon });
const nhanPhan = (p) => ({ chu: PHAN[p].ten, nen: PHAN[p].nen, mau: PHAN[p].chu, icon: PHAN[p].icon });

export function veAvatar(ctx, id, cx, cy, r) {
  const a = AVATAR.find((x) => x.id === id) || AVATAR[0];
  ctx.fillStyle = a.nen;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  const co = r * 1.1;
  veBieuTuong(ctx, a.icon, cx - co / 2, cy - co / 2, co, a.net);
}

export async function veAnhBaiLam(buoi, hd) {
  await Promise.all([document.fonts?.load(`40px ${TIEU_DE}`), document.fonts?.load(`30px ${DAM}`)]).catch(() => {});
  const ho_so = lay('ho_so') || {};
  const k_ = (k) => khoaKhoi(buoi.so, hd, k);

  // Nạp trước mọi hình cần vẽ
  const hinh = new Map();
  const can_nap = [];
  for (const k of hd.khoi) {
    const kk = k_(k);
    if (k.loai === 'o') can_nap.push(`${kk}.ve`);
    if (['ve', 'khung', 'anh_nv', 'nv_moi'].includes(k.loai)) can_nap.push(kk);
    if (k.loai === 'anh_phieu') can_nap.push(`${kk}.1`, `${kk}.2`);
    if (k.loai === 've_nv') can_nap.push(...nvCoTen().map((nv) => `${kk}.${nv.id}`));
  }
  if (hd.khoi.some((k) => k.loai === 'phim_4')) can_nap.push(...KHOA_PHIM.khung);
  await Promise.all(can_nap.map(async (kk) => hinh.set(kk, await napBlob(kk))));
  const nhan_vat = await napHinh(`img/${hd.hinh}.png`);

  const rong_the = W - LE * 2;
  const rong_chu = rong_the - DEM * 2;

  // Đoạn chữ: trả về chiều cao, vẽ nếu ve = true
  const doanChu = (ctx, ve, chu, x, y, rong, { font = `30px ${THUONG}`, mau = THAN, cao_dong = 42 } = {}) => {
    ctx.font = font;
    const dong = chiaDong(ctx, chu, rong);
    if (ve) {
      ctx.fillStyle = mau;
      ctx.textBaseline = 'top';
      dong.forEach((d, i) => ctx.fillText(d, x, y + i * cao_dong));
      ctx.textBaseline = 'alphabetic';
    }
    return dong.length * cao_dong;
  };

  const traLoi = (v) => (typeof v === 'string' && v.trim() ? v.trim() : null);

  // Thẻ một câu hỏi: nhãn, câu hỏi, câu trả lời; tranh (nếu có) đặt bên phải.
  const theCauHoi = (ctx, ve, y, { nhan, hoi, tra_loi, anh, them, co_anh = [400, 300] }) => {
    const [aw, ah] = co_anh;
    const rong_trai = anh ? rong_chu - aw - 20 : rong_chu;
    let yy = y + DEM;
    if (nhan) {
      chip(ctx, ve, LE + DEM, yy, nhan);
      yy += 62;
    }
    yy += doanChu(ctx, ve, hoi, LE + DEM, yy, rong_trai, { font: `32px ${DAM}`, cao_dong: 44 }) + 10;
    yy += doanChu(ctx, ve, tra_loi || dich(anh ? 'Em trả lời bằng tranh.' : 'Chưa làm'), LE + DEM, yy, rong_trai, { mau: tra_loi ? THAN : MO });
    if (them) yy += 8 + doanChu(ctx, ve, them, LE + DEM, yy + 8, rong_trai, { font: `30px ${DAM}`, mau: CAM_DAM });
    const cao = Math.max(yy - y, anh ? ah + DEM : 0) + DEM;
    if (ve && anh) anhVua(ctx, anh, LE + rong_the - DEM - aw, y + DEM, aw, ah);
    return cao;
  };

  const theNen = (ctx, y, cao) => {
    ctx.fillStyle = '#FFFFFF';
    hop(ctx, LE, y, rong_the, cao, 28);
    ctx.fill();
    ctx.strokeStyle = VIEN;
    ctx.lineWidth = 3;
    ctx.stroke();
  };

  // Lưới 2 x 2 khung tranh kèm câu của từng phần
  const luoiKhung = (ctx, ve, y, khoa_anh) => {
    const o_w = (rong_chu - 24) / 2;
    const o_h = (o_w * 3) / 4;
    let yy = y + DEM;
    for (let hang = 0; hang < 2; hang++) {
      let cao_hang = 0;
      for (let cot = 0; cot < 2; cot++) {
        const i = hang * 2 + cot;
        const p = PHAN[`p${i + 1}`];
        const x = LE + DEM + cot * (o_w + 24);
        const img = hinh.get(khoa_anh[i]);
        if (ve) {
          if (img) anhVua(ctx, img, x, yy, o_w, o_h);
          else {
            ctx.fillStyle = p.nhat;
            hop(ctx, x, yy, o_w, o_h, 18);
            ctx.fill();
            ctx.setLineDash([14, 10]);
            ctx.strokeStyle = '#C9B48F';
            ctx.lineWidth = 3;
            ctx.stroke();
            ctx.setLineDash([]);
          }
          chip(ctx, true, x + 14, yy + 14, nhanPhan(`p${i + 1}`));
        }
        const cau = cauKhung(`p${i + 1}`).du;
        const c = doanChu(ctx, ve, cau || dich('Chưa viết'), x, yy + o_h + 12, o_w, { font: `26px ${THUONG}`, cao_dong: 36, mau: cau ? THAN : MO });
        cao_hang = Math.max(cao_hang, o_h + 12 + c);
      }
      yy += cao_hang + 24;
    }
    return yy - y - 24 + DEM;
  };

  // Ảnh tờ phiếu: 1 ảnh rộng hết thẻ, 2 ảnh thì đặt cạnh nhau; không cắt mép.
  const anhRong = (ctx, ve, y, nhan, ds) => {
    let yy = y + DEM;
    yy += doanChu(ctx, ve, dich(nhan), LE + DEM, yy, rong_chu, { font: `32px ${DAM}`, cao_dong: 44 }) + 12;
    if (!ds.length) return yy - y + doanChu(ctx, ve, dich('Chưa có ảnh'), LE + DEM, yy, rong_chu, { mau: MO }) + DEM;
    const w = ds.length === 1 ? rong_chu : (rong_chu - 24) / 2;
    const hh = (w * 3) / 4;
    if (ve) ds.forEach((img, i) => anhChua(ctx, img, LE + DEM + i * (w + 24), yy, w, hh));
    return yy - y + hh + DEM;
  };

  // Bảng Nhân vật × Cảnh
  const bangNv = (ctx, ve, y) => {
    const ds = nvCoTen();
    const n = soCanh();
    const ct = caoTrao();
    const chinh = nvChinh();
    let yy = y + DEM;
    yy += doanChu(ctx, ve, dich('Nhân vật nào có ở cảnh nào?'), LE + DEM, yy, rong_chu, { font: `32px ${DAM}`, cao_dong: 44 }) + 12;
    if (!n || !ds.length) return yy - y + doanChu(ctx, ve, dich('Chưa làm'), LE + DEM, yy, rong_chu, { mau: MO }) + DEM;
    const w_ten = 250;
    const w_dem = 120;
    const w_vai = 120;
    const w_o = Math.min(96, (rong_chu - w_ten - w_dem - w_vai) / n);
    const x0 = LE + DEM;
    const x_dem = x0 + w_ten + n * w_o;
    const x_vai = x_dem + w_dem;
    const H_DAU = 56;
    const H_DONG = 64;
    const dem = ds.map((nv) => canhCua(nv).length);
    const nhieu_nhat = Math.max(0, ...dem);
    if (ve) {
      ctx.font = `24px ${DAM}`;
      ctx.textBaseline = 'middle';
      ctx.fillStyle = THAN;
      ctx.textAlign = 'left';
      ctx.fillText(dich('Nhân vật'), x0 + 8, yy + H_DAU / 2);
      ctx.textAlign = 'center';
      for (let c = 0; c < n; c++) {
        const x = x0 + w_ten + c * w_o;
        if (ct.includes(c + 1)) {
          ctx.fillStyle = PHAN.p2.nen;
          hop(ctx, x + 3, yy, w_o - 6, H_DAU, 12);
          ctx.fill();
        }
        ctx.fillStyle = THAN;
        const nhan_cot = dich(`Cảnh ${c + 1}`);
        ctx.fillText(ctx.measureText(nhan_cot).width < w_o - 8 ? nhan_cot : String(c + 1), x + w_o / 2, yy + H_DAU / 2);
      }
      ctx.fillText(dich('Số cảnh'), x_dem + w_dem / 2, yy + H_DAU / 2);
      ctx.fillText(dich('Vai'), x_vai + w_vai / 2, yy + H_DAU / 2);
      ds.forEach((nv, i) => {
        const yd = yy + H_DAU + i * H_DONG;
        if (nhieu_nhat > 0 && dem[i] === nhieu_nhat) {
          ctx.fillStyle = PHAN.p3.nhat;
          ctx.fillRect(x0, yd, x_vai + w_vai - x0, H_DONG);
        }
        const co = canhCua(nv);
        for (let c = 0; c < n; c++) {
          const x = x0 + w_ten + c * w_o;
          if (ct.includes(c + 1)) {
            ctx.fillStyle = PHAN.p2.nhat;
            ctx.fillRect(x + 3, yd, w_o - 6, H_DONG);
          }
          if (co.includes(c + 1)) veBieuTuong(ctx, 'check', x + w_o / 2 - 18, yd + H_DONG / 2 - 18, 36, THAN);
        }
        ctx.strokeStyle = VIEN;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x0, yd);
        ctx.lineTo(x_vai + w_vai, yd);
        ctx.stroke();
        ctx.font = `26px ${DAM}`;
        ctx.fillStyle = THAN;
        ctx.textAlign = 'left';
        ctx.fillText(catChu(ctx, nv.ten.trim(), w_ten - 16), x0 + 8, yd + H_DONG / 2);
        ctx.textAlign = 'center';
        ctx.fillText(String(dem[i]), x_dem + w_dem / 2, yd + H_DONG / 2);
        if (chinh) {
          const la_chinh = chinh.id === nv.id;
          ctx.fillStyle = la_chinh ? CAM_DAM : MO;
          ctx.fillText(dich(la_chinh ? 'Chính' : 'Phụ'), x_vai + w_vai / 2, yd + H_DONG / 2);
        }
      });
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
    }
    yy += H_DAU + ds.length * H_DONG + 16;
    yy += doanChu(ctx, ve, dich(chinh ? `Nhân vật chính: ${chinh.ten.trim()}` : 'Em chưa chọn nhân vật chính.'), LE + DEM, yy, rong_chu,
      { font: `30px ${DAM}`, mau: chinh ? CAM_DAM : MO });
    return yy - y + DEM;
  };

  const dungTrang = (ctx, ve) => {
    let y = LE;
    // Đầu trang
    if (ve) {
      ctx.fillStyle = KEM;
      ctx.fillRect(0, 0, W, 100000);
      if (nhan_vat) {
        const cao = 220;
        const r = cao / nhan_vat.naturalHeight;
        ctx.drawImage(nhan_vat, W - LE - nhan_vat.naturalWidth * r, y - 10, nhan_vat.naturalWidth * r, cao);
      }
      veAvatar(ctx, ho_so.avatar, LE + 48, y + 48, 48);
    }
    const rong_dau = W - LE * 2 - 120 - 220;
    let yy = y;
    yy += doanChu(ctx, ve, dich(`Buổi ${buoi.so}: ${buoi.ten}`), LE + 120, yy, rong_dau, { font: `26px ${DAM}`, mau: MO, cao_dong: 36 });
    yy += doanChu(ctx, ve, dich(hd.ten), LE + 120, yy + 4, rong_dau, { font: `52px ${TIEU_DE}`, cao_dong: 64 }) + 8;
    yy += doanChu(ctx, ve, dich(`Đạo diễn ${ho_so.biet_danh || ''} · ${ngayHomNay()}`), LE + 120, yy, rong_dau, { font: `30px ${DAM}`, mau: CAM_DAM, cao_dong: 40 });
    y = Math.max(yy, y + 210) + 28;

    let da_ve_khung = false;
    for (const k of hd.khoi) {
      const khoa = k_(k);
      if (k.loai === 'muc') {
        y += doanChu(ctx, ve, dich(k.ten), LE, y + 8, rong_the, { font: `38px ${TIEU_DE}`, cao_dong: 48 }) + 24;
        continue;
      }
      // Mỗi thẻ: đo chiều cao trước, vẽ nền thẻ rồi vẽ nội dung
      const the = (fn) => {
        const cao = fn(ctx, false, y);
        if (ve) {
          theNen(ctx, y, cao);
          fn(ctx, true, y);
        }
        y += cao + 20;
      };
      if (k.loai === 'o') {
        const nhan = k.tang ? nhanTang(k.tang) : null;
        the((c, v, y0) => theCauHoi(c, v, y0, {
          nhan, hoi: dich(k.hoi), tra_loi: traLoi(lay(khoa)), anh: hinh.get(`${khoa}.ve`),
        }));
      } else if (k.loai === 'nv_moi') {
        const ten = traLoi(lay(`${khoa}.ten`));
        the((cx, v, y0) => theCauHoi(cx, v, y0, { hoi: dich(k.nhan), tra_loi: ten ? dich(`Tên: ${ten}`) : null, anh: hinh.get(khoa), co_anh: [300, 400] }));
      } else if (k.loai === 'goi_y') {
        the((cx, v, y0) => theCauHoi(cx, v, y0, { hoi: dich(k.hoi), tra_loi: traLoi(lay(khoa)) }));
      } else if (k.loai === 'link') {
        the((cx, v, y0) => theCauHoi(cx, v, y0, { hoi: dich(k.nhan), tra_loi: dich(k.ghi) }));
      } else if (k.loai === 've') {
        const img = hinh.get(khoa);
        the((cx, v, y0) => {
          let h0 = DEM + doanChu(cx, v, dich(k.nhan), LE + DEM, y0 + DEM, rong_chu, { font: `32px ${DAM}`, cao_dong: 44 }) + 12;
          if (img) {
            if (v) anhVua(cx, img, LE + DEM, y0 + h0, rong_chu, (rong_chu * 3) / 4);
            h0 += (rong_chu * 3) / 4;
          } else h0 += doanChu(cx, v, dich('Chưa vẽ'), LE + DEM, y0 + h0, rong_chu, { mau: MO });
          return h0 + DEM;
        });
      } else if (k.loai === 'phim_4' && !da_ve_khung) {
        da_ve_khung = true;
        the((cx, v, y0) => luoiKhung(cx, v, y0, KHOA_PHIM.khung));
      } else if (k.loai === 'clip') {
        the((cx, v, y0) => theCauHoi(cx, v, y0, { hoi: dich('Clip kể chuyện 60 đến 90 giây'), tra_loi: lay(khoa) === true ? dich('Em đã quay xong.') : null }));
      } else if (k.loai === 'anh_phieu') {
        const ds = [1, 2].map((i) => hinh.get(`${khoa}.${i}`)).filter(Boolean);
        the((cx, v, y0) => anhRong(cx, v, y0, k.nhan, ds));
      } else if (k.loai === 'so_canh') {
        const n = soCanh();
        the((cx, v, y0) => theCauHoi(cx, v, y0, { hoi: dich(k.hoi), tra_loi: n ? dich(`${n} cảnh`) : null }));
      } else if (k.loai === 'cao_trao') {
        const ct = caoTrao();
        the((cx, v, y0) => theCauHoi(cx, v, y0, { nhan: { ...nhanPhan('p2'), chu: 'Ôi không!', icon: 'mountain' }, hoi: dich(k.hoi), tra_loi: ct.length ? dich(`Cảnh ${noiSo(ct)}`) : null }));
      } else if (k.loai === 'bang_nv') {
        the((cx, v, y0) => bangNv(cx, v, y0));
      } else if (k.loai === 'anh_nv') {
        const chinh = nvChinh();
        the((cx, v, y0) => theCauHoi(cx, v, y0, {
          hoi: dich(k.nhan), tra_loi: chinh ? dich(`Nhân vật chính: ${chinh.ten.trim()}`) : null, anh: hinh.get(khoa), co_anh: [300, 400],
        }));
      } else if (k.loai === 'cau_mau') {
        const dong_ho = hd.khoi.find((x) => x.loai === 'dong_ho');
        const da_noi = dong_ho && lay(k_(dong_ho)) === true;
        the((cx, v, y0) => theCauHoi(cx, v, y0, {
          hoi: dich('Câu giới thiệu của em'), tra_loi: cauGioiThieu(dieuMuon(traLoi(lay(khoa)))).map(dich).join(' '), them: da_noi ? dich(`Em đã tập nói đủ ${dong_ho.giay} giây.`) : null,
        }));
      } else if (k.loai === 've_nv') {
        const ds = nvCoTen();
        const chinh = nvChinh();
        if (!ds.length) the((cx, v, y0) => theCauHoi(cx, v, y0, { hoi: dich('Tranh các nhân vật'), tra_loi: null }));
        for (const nv of ds) {
          const canh = canhCua(nv);
          const vi_sao = traLoi(lay(`${khoa}.${nv.id}.vi_sao`));
          const nhan = chinh ? (chinh.id === nv.id
            ? { chu: 'Nhân vật chính', nen: PHAN.p1.nen, mau: THAN, icon: 'star' }
            : { chu: 'Nhân vật phụ', nen: '#E4E7EB', mau: THAN }) : null;
          the((cx, v, y0) => theCauHoi(cx, v, y0, {
            nhan, hoi: nv.ten.trim(), anh: hinh.get(`${khoa}.${nv.id}`), co_anh: [300, 400],
            tra_loi: dich(`Xuất hiện ở cảnh: ${canh.length ? noiSo(canh) : dich('chưa đánh dấu')}.\nVì sao phim cần bạn ấy: ${vi_sao || dich('chưa viết')}`),
          }));
        }
      }
    }
    y += doanChu(ctx, ve, dich('Sổ tay đạo diễn · Lớp phim hoạt hình P-AI'), LE, y + 12, rong_the, { font: `24px ${DAM}`, mau: MO, cao_dong: 32 }) + 12;
    return y + LE;
  };

  const do_tam = document.createElement('canvas').getContext('2d');
  const cao = Math.ceil(dungTrang(do_tam, false));
  const tl = Math.min(1, Math.sqrt(16000000 / (W * cao))); // trình duyệt giới hạn diện tích canvas
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(W * tl);
  canvas.height = Math.round(cao * tl);
  const ctx = canvas.getContext('2d');
  ctx.scale(tl, tl);
  dungTrang(ctx, true);
  return canvas;
}

export async function xuatAnhBaiLam(buoi, hd) {
  const canvas = await veAnhBaiLam(buoi, hd);
  const blob = await new Promise((ok) => canvas.toBlob(ok, 'image/png'));
  return new File([blob], `${tenGach(dich(`Bài làm buổi ${buoi.so}`))}-${tenGach(dich(hd.ten))}.png`, { type: 'image/png' });
}
