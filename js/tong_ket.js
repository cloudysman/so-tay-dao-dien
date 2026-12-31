// PDF tổng kết bài làm trên máy này, để bố mẹ, thầy gửi cho nhau hoặc in ra.
// Trang đầu: biệt danh, giờ xuất, số sao, từng hoạt động đã xong hay chưa kèm kết quả ngắn. Sau đó: chi tiết trò chơi
// buổi 1 (lượt chơi đầu làm số chính, lượt gần nhất ghi kèm), câu của lớp ở Túi mù, chi tiết hoạt động buổi 2, buổi 3 (cùng nội
// dung với gói gửi cho thầy, xem chi_tiet.js), rồi ảnh bài làm các hoạt động có chữ, tranh. Chữ vẽ lên canvas nên tiếng
// Việt hiện đúng ở mọi máy; mỗi trang là một ảnh JPEG (xem pdf.js).
// Không dùng chữ "sai": thẻ em phải đặt lại ghi là "cần thử thêm".
import { BUOI, tenTang } from './content.js';
import { DO_VUI, TANG_NAO, AI_LAM, TUI_MU } from './noi_dung_b1.js';
import { ketQuaB2, mucB2 } from './chi_tiet_b2.js';
import { ketQuaB3, mucB3 } from './chi_tiet_b3.js';
import { lay } from './db.js';
import { tienDo, tongSao, khoaXong } from './tien_do.js';
import { docDapAn, demDung, docTuiMu } from './ket_qua.js';
import { chiaDong, veAvatar, veAnhBaiLam, tenGach } from './export.js';
import { ngayHomNay, veBieuTuong } from './ui.js';
import { dich } from './dich.js';
import { taoPdf, docPdfSoTay } from './pdf.js';

const RONG = 1240; // khổ A4 ở khoảng 150 điểm ảnh mỗi inch
const CAO = 1754;
const LE = 90;
const CHAN = 120; // chừa chỗ chân trang
const RONG_CHU = RONG - LE * 2;
const THAN = '#102A43';
const MO = '#5B6B7C';
const CAM = '#C2410C';
const XANH = '#0F766E';
const VIEN = '#E5D5BC';
const NEN_NHAT = '#FFF7E8';
const TIEU_DE = '"Nunito Black", system-ui, sans-serif';
const DAM = '"Nunito ExtraBold", system-ui, sans-serif';
const THUONG = '-apple-system, "Segoe UI", Roboto, sans-serif';
const CHAT_LUONG = 0.8;

const hai = (n) => String(n).padStart(2, '0');
const ngayTep = (d) => `${d.getFullYear()}-${hai(d.getMonth() + 1)}-${hai(d.getDate())}`;
const tenTep = (biet_danh, d) => `${tenGach(dich('Tổng kết'))}-${tenGach(biet_danh) || 'be'}-${ngayTep(d)}.pdf`;

// Các hàm của sổ nhận câu tiếng Việt của app và tự đổi sang ngôn ngữ đang dùng.
// Sổ trang: tự sang trang mới khi hết chỗ; trang xong thì đổi ngay thành JPEG và trả bộ nhớ canvas (iPad ít RAM).
function taoSo(chan_trang) {
  const trang = [];
  let canvas = null;
  let ctx = null;
  let y = 0;
  let so = 0;

  const dongTrang = () => {
    if (!canvas) return;
    const c = canvas;
    ctx.font = `22px ${DAM}`;
    ctx.fillStyle = MO;
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(dich(chan_trang), LE, CAO - 56);
    const chu_so = dich(`Trang ${so}`);
    ctx.fillText(chu_so, RONG - LE - ctx.measureText(chu_so).width, CAO - 56);
    trang.push(new Promise((ok, loi) => {
      c.toBlob(async (b) => {
        try {
          if (!b) throw new Error('Không tạo được ảnh trang');
          ok({ jpeg: new Uint8Array(await b.arrayBuffer()), rong: c.width, cao: c.height });
        } catch (e) {
          loi(e);
        } finally {
          c.width = 0;
          c.height = 0;
        }
      }, 'image/jpeg', CHAT_LUONG);
    }));
    canvas = null;
    ctx = null;
  };

  const trangMoi = () => {
    dongTrang();
    canvas = document.createElement('canvas');
    canvas.width = RONG;
    canvas.height = CAO;
    ctx = canvas.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, RONG, CAO);
    ctx.textBaseline = 'top';
    so += 1;
    y = LE;
  };

  // Còn đủ chỗ cao h không; không đủ thì sang trang mới.
  const can = (h) => {
    if (!canvas || y + h > CAO - CHAN) trangMoi();
  };

  const doDong = (chu, font, rong) => {
    const tam = ctx || document.createElement('canvas').getContext('2d');
    tam.font = font;
    return chiaDong(tam, chu, rong);
  };

  // Đoạn chữ xuống dòng theo bề rộng; mỗi dòng tự sang trang nếu hết chỗ. cua_em: có chữ em viết, đã dịch sẵn phần của app, vẽ nguyên văn.
  const doan = (chu, { font = `30px ${THUONG}`, mau = THAN, cao_dong = 44, x = LE, rong = RONG_CHU, sau = 0, cua_em = false } = {}) => {
    for (const d of doDong(cua_em ? chu : dich(chu), font, rong)) {
      can(cao_dong);
      ctx.font = font;
      ctx.fillStyle = mau;
      ctx.textBaseline = 'top';
      ctx.fillText(d, x, y);
      y += cao_dong;
    }
    y += sau;
  };

  // Tiêu đề mục: giữ cùng trang với ít nhất vài dòng phía sau.
  const tieuDe = (chu, { co = 40, giu = 220 } = {}) => {
    can(giu);
    y += 18;
    doan(chu, { font: `${co}px ${TIEU_DE}`, cao_dong: Math.round(co * 1.3), sau: 10 });
  };

  // Một dòng có biểu tượng tròn ở đầu (đúng: dấu tích xanh; cần thử thêm: vòng lặp cam).
  const dongDau = (chu, { kieu = 'dung', phu = '' } = {}) => {
    const font = `29px ${THUONG}`;
    const x_chu = LE + 56;
    const dong = doDong(dich(chu), font, RONG_CHU - 56);
    const dong_phu = phu ? doDong(dich(phu), `27px ${DAM}`, RONG_CHU - 56) : [];
    can(Math.min(3, dong.length) * 42 + 10);
    const mau = kieu === 'dung' ? XANH : CAM;
    ctx.fillStyle = mau;
    ctx.beginPath();
    ctx.arc(LE + 20, y + 20, 20, 0, Math.PI * 2);
    ctx.fill();
    veBieuTuong(ctx, kieu === 'dung' ? 'check' : 'repeat', LE + 6, y + 6, 28, '#FFFFFF');
    ctx.textBaseline = 'top';
    for (const d of dong) {
      can(42);
      ctx.font = font;
      ctx.fillStyle = THAN;
      ctx.fillText(d, x_chu, y);
      y += 42;
    }
    for (const d of dong_phu) {
      can(40);
      ctx.font = `27px ${DAM}`;
      ctx.fillStyle = mau;
      ctx.fillText(d, x_chu, y);
      y += 40;
    }
    y += 12;
  };

  // Một hàng trong bảng tổng kết: tên hoạt động, nhãn tình trạng bên phải, kết quả ngắn bên dưới (đã dịch, có khi là chữ em viết).
  const hang = (ten, tinh_trang, ket_qua) => {
    const rong_nhan = 300;
    const font_ten = `31px ${DAM}`;
    const font_kq = `28px ${THUONG}`;
    const dong_ten = doDong(dich(ten), font_ten, RONG_CHU - rong_nhan - 60);
    const dong_kq = ket_qua ? doDong(ket_qua, font_kq, RONG_CHU - 48) : [];
    const nhan = dich(tinh_trang.chu);
    const cao = 28 + dong_ten.length * 42 + dong_kq.length * 40 + 24;
    can(cao + 12);
    ctx.fillStyle = NEN_NHAT;
    ctx.strokeStyle = VIEN;
    ctx.lineWidth = 2;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(LE, y, RONG_CHU, cao, 22);
    else ctx.rect(LE, y, RONG_CHU, cao);
    ctx.fill();
    ctx.stroke();
    ctx.textBaseline = 'top';
    let yy = y + 26;
    ctx.font = font_ten;
    ctx.fillStyle = THAN;
    dong_ten.forEach((d) => { ctx.fillText(d, LE + 24, yy); yy += 42; });
    ctx.font = font_kq;
    ctx.fillStyle = MO;
    dong_kq.forEach((d) => { ctx.fillText(d, LE + 24, yy); yy += 40; });
    // Nhãn tình trạng
    const xong = tinh_trang.xong;
    ctx.font = `25px ${DAM}`;
    const w = Math.min(rong_nhan, ctx.measureText(nhan).width + 36);
    const x = LE + RONG_CHU - 24 - w;
    ctx.fillStyle = xong ? '#D1FAE5' : tinh_trang.do_dang ? '#FFEDD5' : '#E2E8F0';
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y + 22, w, 44, 22);
    else ctx.rect(x, y + 22, w, 44);
    ctx.fill();
    ctx.fillStyle = xong ? XANH : tinh_trang.do_dang ? CAM : MO;
    ctx.textBaseline = 'middle';
    ctx.fillText(nhan, x + 18, y + 45);
    ctx.textBaseline = 'top';
    y += cao + 12;
  };

  // Ảnh bài làm (canvas cao): co cho vừa bề ngang, cắt thành nhiều trang nếu dài.
  const anh = (nguon) => {
    const tl = RONG_CHU / nguon.width;
    let sy = 0;
    if (canvas && CAO - CHAN - y < 360) trangMoi();
    can(360);
    while (sy < nguon.height) {
      if (CAO - CHAN - y < 120) trangMoi();
      const con = CAO - CHAN - y;
      const sh = Math.min(nguon.height - sy, con / tl);
      ctx.drawImage(nguon, 0, sy, nguon.width, sh, LE, y, RONG_CHU, sh * tl);
      y += sh * tl;
      sy += sh;
    }
    y += 30;
  };

  // Bảng nhiều cột (bảng cả lớp): hàng đầu là tên cột, cột đầu là biệt danh; ô "Xong" màu xanh, "Chưa" màu xám.
  const bang = (cot, cac_hang) => {
    const font_dau = `24px ${DAM}`;
    const font_o = `26px ${THUONG}`;
    const dong_dau = cot.map((c) => doDong(dich(c.ten), font_dau, c.rong - 16));
    const cao_dau = Math.max(...dong_dau.map((d) => d.length)) * 32 + 24;
    const veDau = () => {
      can(cao_dau + 70);
      let x = LE;
      ctx.fillStyle = THAN;
      ctx.fillRect(LE, y, RONG_CHU, cao_dau);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = font_dau;
      ctx.textBaseline = 'top';
      cot.forEach((c, j) => {
        dong_dau[j].forEach((d, k) => ctx.fillText(d, x + 8, y + 12 + k * 32));
        x += c.rong;
      });
      y += cao_dau;
    };
    veDau();
    cac_hang.forEach((hang_o, i) => {
      const dong_o = cot.map((c, j) => (j === 0 ? doDong(String(hang_o[0]), `26px ${DAM}`, c.rong - 16) : doDong(dich(String(hang_o[j] ?? '')), font_o, c.rong - 16)));
      const cao = Math.max(...dong_o.map((d) => d.length)) * 36 + 22;
      if (y + cao > CAO - CHAN) { trangMoi(); veDau(); }
      ctx.fillStyle = i % 2 ? '#FFFFFF' : NEN_NHAT;
      ctx.fillRect(LE, y, RONG_CHU, cao);
      let x = LE;
      cot.forEach((c, j) => {
        const v = String(hang_o[j] ?? '');
        ctx.font = j === 0 ? `26px ${DAM}` : font_o;
        ctx.fillStyle = j === 0 ? THAN : v === 'Xong' ? XANH : v === 'Chưa' ? MO : THAN;
        dong_o[j].forEach((d, k) => ctx.fillText(d, x + 8, y + 11 + k * 36));
        x += c.rong;
      });
      ctx.strokeStyle = VIEN;
      ctx.lineWidth = 1;
      ctx.strokeRect(LE, y, RONG_CHU, cao);
      y += cao;
    });
    y += 24;
  };

  return {
    bang,
    get ctx() { if (!canvas) trangMoi(); return ctx; },
    get y() { return y; },
    set y(v) { y = v; },
    can,
    trangMoi,
    doan,
    tieuDe,
    dongDau,
    hang,
    anh,
    async xong() {
      dongTrang();
      return Promise.all(trang);
    },
  };
}

// ----- Đọc kết quả -----

// Câu ngắn cho một lượt: "10/13 thẻ"; lượt chưa xong thì ghi số đã làm: "3/5 (đã làm 5/13 thẻ)".
function tomLuot(luot, tong, don_vi) {
  const da_lam = luot.muc.length;
  const [dung, ten] = [`${demDung(luot)}/${da_lam}`, dich(don_vi)];
  return da_lam < tong ? `${dung} (${dich(`đã làm ${da_lam}/${tong}`)} ${ten})` : `${dung} ${ten}`;
}

// Buổi có bản đồ: muc(mã, hàm đổi chữ) là các mục chi tiết, kq(mã) là câu ngắn ở trang đầu.
const BUOI_BAN_DO = { 2: { muc: mucB2, kq: ketQuaB2 }, 3: { muc: mucB3, kq: ketQuaB3 } };
const daBatDau = (so, id) => !!BUOI_BAN_DO[so]?.muc(id).length;

const TONG_TRO = { 'do-vui': [DO_VUI.cau.length, 'câu'], 'tang-nao': [TANG_NAO.the.length, 'thẻ'], 'ai-lam': [AI_LAM.the.length, 'thẻ'] };

// Nhãn rồi tới câu trả lời; nhãn đã có dấu hỏi, dấu than hay dấu chấm ở cuối thì không thêm dấu hai chấm.
const nhanVaChu = (nhan, chu) => `${nhan}${/[?!.]$/.test(nhan) ? '' : ':'} ${chu}`;

// Câu của lớp ở Túi mù (đủ ba món) và kết quả soi lỗi; chưa đủ ba món thì null.
function cauTuiMu() {
  const tm = docTuiMu();
  if (!tm?.cau) return null;
  const phan = TUI_MU.cau_lop(...['nhan_vat', 'lam_gi', 'o_dau'].map((l) => dich(tm.mon[l])));
  return { cau: phan.map(dich).join('').replace(/\s+/g, ' '), soi: tm.soi };
}

function ketQuaTroChoi(so, hd) {
  const xong = lay(khoaXong(so, hd.id)) === true;
  const da = TONG_TRO[hd.id] ? docDapAn(hd.id, so) : null;
  let ket_qua = '';
  let o = xong ? 'Xong' : 'Chưa';
  if (da) o = `${demDung(da.lan_dau)}/${da.lan_dau.muc.length}`;
  if (da) {
    const [tong, don_vi] = TONG_TRO[hd.id];
    ket_qua = dich(`Đúng ngay lần đầu: ${tomLuot(da.lan_dau, tong, don_vi)}.`);
    if (da.so_luot > 1 && da.gan_nhat && da.gan_nhat.bat_dau !== da.lan_dau.bat_dau) {
      ket_qua += dich(` Chơi ${da.so_luot} lượt, lượt gần nhất: ${tomLuot(da.gan_nhat, tong, don_vi)}.`);
    }
  } else if (TONG_TRO[hd.id] && xong) {
    ket_qua = dich('Đã xong, chưa có chi tiết (bé chơi trước khi app ghi đáp án).');
  } else if (hd.id === 'tui-mu') {
    const tm = cauTuiMu();
    if (tm) ket_qua = dich(`Câu của lớp: ${tm.cau}`);
  } else {
    ket_qua = BUOI_BAN_DO[so]?.kq(hd.id) || '';
  }
  const do_dang = !xong && (!!(da || ket_qua) || daBatDau(so, hd.id));
  if (!da && !xong && do_dang) o = 'Đang làm';
  return { tinh_trang: { chu: xong ? 'Đã xong' : do_dang ? 'Đang làm' : 'Chưa làm', xong, do_dang }, ket_qua, o };
}

function ketQuaHoatDong(so, hd) {
  const td = tienDo(so, hd);
  if (td.sao) return { tinh_trang: { chu: 'Đã xong', xong: true }, ket_qua: '', o: 'Xong' };
  if (td.xong > 0) return { tinh_trang: { chu: `Đã làm ${td.xong}/${td.tong}`, do_dang: true }, ket_qua: '', o: `${td.xong}/${td.tong} phần` };
  return { tinh_trang: { chu: 'Chưa làm' }, ket_qua: '', o: 'Chưa' };
}

// ----- Tạo PDF -----

export async function xuatPdfTongKet() {
  await Promise.all([document.fonts?.load(`40px ${TIEU_DE}`), document.fonts?.load(`30px ${DAM}`)]).catch(() => {});
  const ho_so = lay('ho_so') || {};
  const biet_danh = String(ho_so.biet_danh || '').trim() || dich('chưa có biệt danh');
  const luc = new Date();
  const s = taoSo(`Sổ tay đạo diễn · Tổng kết bài làm của ${biet_danh}`);

  // Trang đầu
  const ctx = s.ctx;
  veAvatar(ctx, ho_so.avatar, LE + 70, LE + 70, 70);
  ctx.textBaseline = 'top';
  ctx.fillStyle = CAM;
  ctx.font = `30px ${DAM}`;
  ctx.fillText(dich('Sổ tay đạo diễn · Lớp phim hoạt hình P-AI'), LE + 170, LE + 6);
  ctx.fillStyle = THAN;
  ctx.font = `60px ${TIEU_DE}`;
  ctx.fillText(dich('Tổng kết bài làm'), LE + 170, LE + 46);
  s.y = LE + 170;
  s.doan(`Đạo diễn: ${biet_danh}`, { font: `38px ${DAM}`, cao_dong: 52 });
  s.doan(`Xuất lúc ${hai(luc.getHours())}:${hai(luc.getMinutes())} ngày ${ngayHomNay(luc)}. Bé có ${tongSao()} ngôi sao.`,
    { font: `29px ${THUONG}`, mau: MO, sau: 6 });
  s.doan('"Đúng ngay lần đầu" là số câu, số thẻ bé làm đúng ở lần thử đầu tiên của lượt chơi đầu.',
    { font: `26px ${THUONG}`, mau: MO, cao_dong: 38, sau: 8 });

  // Buổi chưa làm gì (trừ buổi 1) chỉ ghi một dòng, đỡ dài tệp.
  const da_mo = BUOI.filter((b) => b.hoat_dong);
  const coLam = (b) => b.hoat_dong.some((hd) => (hd.tro_choi
    ? lay(khoaXong(b.so, hd.id)) === true || !!(TONG_TRO[hd.id] && docDapAn(hd.id, b.so)) || (hd.id === 'tui-mu' && !!cauTuiMu())
      || daBatDau(b.so, hd.id)
    : tienDo(b.so, hd).xong > 0));
  const chua_lam = da_mo.filter((b) => b.so !== 1 && !coLam(b)).map((b) => b.so);
  const tom_tat = { v: 1, biet_danh, luc: luc.toISOString(), sao: tongSao(), hd: [] };
  for (const b of da_mo) {
    if (chua_lam.includes(b.so)) continue;
    s.tieuDe(`Buổi ${b.so}. ${b.ten}`, { co: 36 });
    for (const hd of b.hoat_dong) {
      const kq = hd.tro_choi ? ketQuaTroChoi(b.so, hd) : ketQuaHoatDong(b.so, hd);
      s.hang(hd.ten, kq.tinh_trang, kq.ket_qua);
      tom_tat.hd.push({ so: b.so, id: hd.id, o: kq.o });
    }
  }
  if (chua_lam.length) s.doan(`Buổi ${chua_lam.join(', ')}: bé chưa làm bài.`, { mau: MO, sau: 6 });

  // Chi tiết trò chơi buổi 1 (lượt chơi đầu)
  const do_vui = docDapAn('do-vui');
  const tang_nao = docDapAn('tang-nao');
  const ai_lam = docDapAn('ai-lam');
  const tui_mu = cauTuiMu();
  if (do_vui || tang_nao || ai_lam || tui_mu) {
    s.trangMoi();
    s.doan('Chi tiết trò chơi buổi 1', { font: `48px ${TIEU_DE}`, cao_dong: 62, sau: 4 });
    s.doan('Ghi theo lượt chơi đầu tiên của bé.', { font: `27px ${THUONG}`, mau: MO, cao_dong: 38, sau: 4 });
  }
  if (do_vui) {
    s.tieuDe('Đố vui Not Today', { co: 36 });
    do_vui.lan_dau.muc.forEach((m, k) => {
      s.doan(`Câu ${k + 1}. ${m.hoi}`, { font: `29px ${DAM}`, cao_dong: 42, sau: 4 });
      const chon = Array.isArray(m.chon) && m.chon.length ? m.chon.map(dich).join(', ') : dich('chưa chọn');
      const dap_an = Array.isArray(m.dap_an) ? m.dap_an.map(dich).join(', ') : '';
      if (m.dung) s.dongDau(`Bé chọn: ${chon}.`, { kieu: 'dung' });
      else s.dongDau(`Bé chọn: ${chon}.`, { kieu: 'thu', phu: `Cần thử thêm. Đáp án: ${dap_an}.` });
    });
  }
  const chiTietThe = (tieu_de, da, tenCho) => {
    s.tieuDe(tieu_de, { co: 36 });
    const muc = da.lan_dau.muc;
    const can_thu = muc.filter((m) => Array.isArray(m.sai) && m.sai.length);
    s.doan(`Bé đặt ${muc.length} thẻ; ${muc.length - can_thu.length} thẻ đúng ngay lần đầu.`, { mau: MO, sau: 6 });
    for (const m of muc) {
      const dong = `${dich(m.chu)} → ${dich(tenCho(m.dung))}`;
      if (Array.isArray(m.sai) && m.sai.length) {
        s.dongDau(dong, { kieu: 'thu', phu: `Cần thử thêm. Bé đặt thử: ${m.sai.map(tenCho).map(dich).join(', ')}.` });
      } else {
        s.dongDau(dong, { kieu: 'dung' });
      }
    }
  };
  if (tang_nao) chiTietThe('Tầng nào đây?', tang_nao, tenTang);
  if (ai_lam) chiTietThe('Ai làm việc này?', ai_lam, (id) => AI_LAM.o.find((x) => x.id === id)?.ten || id);
  if (tui_mu) {
    s.tieuDe('Túi mù (cả lớp làm chung)', { co: 36 });
    s.doan(`Câu của lớp: ${tui_mu.cau}`, { sau: 6 });
    for (const x of tui_mu.soi) {
      if (typeof x.kq === 'boolean') s.dongDau(nhanVaChu(dich(x.hoi), dich(x.kq ? 'Đúng' : 'Chưa đúng')), { kieu: x.kq ? 'dung' : 'thu' });
    }
  }

  // Chi tiết các hoạt động buổi 2, buổi 3
  for (const [so, { muc }] of Object.entries(BUOI_BAN_DO)) {
    const ds = da_mo.find((b) => b.so === Number(so)).hoat_dong.filter((hd) => hd.tro_choi)
      .map((hd) => ({ ten: hd.ten, muc: muc(hd.id, dich) })).filter((hd) => hd.muc.length);
    if (!ds.length) continue;
    s.trangMoi();
    s.doan(`Chi tiết các hoạt động buổi ${so}`, { font: `48px ${TIEU_DE}`, cao_dong: 62, sau: 16 });
    for (const hd of ds) {
      s.tieuDe(hd.ten, { co: 36 });
      for (const m of hd.muc) s.doan(nhanVaChu(dich(m.nhan), m.chu || dich('có ảnh trên máy của bé')), { sau: 6, cua_em: true });
    }
  }

  // Ảnh bài làm các hoạt động có chữ, tranh
  const co_bai = [];
  for (const b of da_mo) for (const hd of b.hoat_dong) if (!hd.tro_choi && tienDo(b.so, hd).xong > 0) co_bai.push([b, hd]);
  if (co_bai.length) {
    s.trangMoi();
    s.doan('Bài làm có chữ, tranh', { font: `48px ${TIEU_DE}`, cao_dong: 62, sau: 16 });
    for (const [b, hd] of co_bai) {
      let nguon = null;
      try {
        nguon = await veAnhBaiLam(b, hd);
      } catch (e) {
        console.warn('Không vẽ được ảnh bài làm', hd.id, e);
      }
      if (!nguon) {
        s.doan(`Buổi ${b.so}, ${dich(hd.ten)}: chưa vẽ được ảnh bài làm, thầy xem trực tiếp trên máy của bé.`, { mau: MO, sau: 12 });
        continue;
      }
      s.anh(nguon);
      nguon.width = 0;
      nguon.height = 0;
    }
  }

  const trang = await s.xong();
  const pdf = taoPdf(trang, { tieu_de: dich(`Tổng kết bài làm của ${biet_danh}`), biet_danh, tom_tat: JSON.stringify(tom_tat) });
  return {
    tep: new File([pdf], tenTep(biet_danh, luc), { type: 'application/pdf' }),
    bia: new Blob([trang[0].jpeg], { type: 'image/jpeg' }),
    so_trang: trang.length,
  };
}

// ----- Gộp PDF cả lớp -----

const TEN_NGAN = { 'do-vui': 'Đố vui', 'tang-nao': 'Tầng nào đây?', 'ai-lam': 'Ai làm việc này?', 'sach-lat': 'Sách lật',
  'tui-mu': 'Túi mù', ve_nha: 'Bài về nhà', yeu_thich: 'Phim em yêu thích', 'du-doan': 'Dự đoán', xep: 'Xếp chuyện',
  'hat-giong': 'Hạt giống', viet: 'Bản nháp', 'tro-ly': 'Bản chốt', khung: '4 khung', 'phim-thu': 'Phim thử', 'giu-doi-dung': 'Giữ, Đổi, Đừng', 've-ra-cua': 'Vé',
  rap: 'Rạp', 'ho-chieu': 'Hộ chiếu', 'tinh-mat': 'Tinh mắt', 'tau-mau': 'Tàu mẫu', 'doan-tau': 'Tàu của em', 'hanh-khach': 'Hành khách', 'boi-canh': 'Bối cảnh', 'kiem-dinh': 'Kiểm định' };

// cac_tep: các tệp PDF tổng kết của từng bé (xuất từ app). Trả về tệp gộp: trang đầu có bảng kết quả từng buổi
// của cả lớp, sau đó là các trang của từng bé (giữ nguyên ảnh trang, không nén lại). bo_qua: tên các tệp không đọc được.
export async function xuatPdfCaLop(cac_tep) {
  await Promise.all([document.fonts?.load(`40px ${TIEU_DE}`), document.fonts?.load(`30px ${DAM}`)]).catch(() => {});
  const cac_be = [];
  const bo_qua = [];
  for (const tep of cac_tep) {
    let doc = null;
    try {
      doc = docPdfSoTay(await tep.arrayBuffer());
    } catch (e) {
      console.warn('Không đọc được tệp', tep.name, e);
    }
    if (doc) cac_be.push(doc);
    else bo_qua.push(tep.name);
  }
  if (!cac_be.length) return { tep: null, bia: null, so_be: 0, bo_qua };
  cac_be.sort((a, b) => a.biet_danh.localeCompare(b.biet_danh, 'vi'));

  const luc = new Date();
  const s = taoSo('Sổ tay đạo diễn · Tổng kết cả lớp');
  const ctx = s.ctx;
  ctx.textBaseline = 'top';
  ctx.fillStyle = CAM;
  ctx.font = `30px ${DAM}`;
  ctx.fillText(dich('Sổ tay đạo diễn · Lớp phim hoạt hình P-AI'), LE, LE);
  ctx.fillStyle = THAN;
  ctx.font = `60px ${TIEU_DE}`;
  ctx.fillText(dich('Tổng kết cả lớp'), LE, LE + 40);
  s.y = LE + 130;
  s.doan(`Gộp lúc ${hai(luc.getHours())}:${hai(luc.getMinutes())} ngày ${ngayHomNay(luc)}, ${cac_be.length} bé: ${cac_be.map((b) => b.biet_danh).join(', ')}.`,
    { font: `29px ${THUONG}`, mau: MO, sau: 10 });

  const rong_ten = 190;
  const coLamBuoi = (so) => cac_be.some((be) => be.tom_tat?.hd?.some((x) => x.so === so));
  for (const b of BUOI.filter((x) => x.hoat_dong && (x.so === 1 || coLamBuoi(x.so)))) {
    const cot_hd = b.hoat_dong.map((hd) => ({ id: hd.id, ten: TEN_NGAN[hd.id] || hd.ten }));
    const rong_o = Math.floor((RONG_CHU - rong_ten) / cot_hd.length);
    s.tieuDe(`Buổi ${b.so}. ${b.ten}`, { co: 34, giu: 300 });
    s.bang([{ ten: 'Bé', rong: rong_ten }, ...cot_hd.map((c) => ({ ten: c.ten, rong: rong_o }))],
      cac_be.map((be) => [be.biet_danh, ...cot_hd.map((c) => {
        const o = be.tom_tat?.hd?.find((x) => x.so === b.so && x.id === c.id)?.o;
        return o || (be.tom_tat ? 'Chưa' : '?');
      })]));
  }
  s.doan('Ô có dấu gạch chéo: số câu hoặc số thẻ bé làm đúng ngay lần đầu / số bé đã làm, tính ở lượt chơi đầu. '
    + 'Xong: đã làm hết. Chưa: chưa làm. Chi tiết từng câu, từng thẻ ở các trang của từng bé phía sau.', { font: `26px ${THUONG}`, mau: MO, cao_dong: 38, sau: 10 });
  if (cac_be.some((be) => !be.tom_tat)) {
    s.doan('Dấu ?: tệp của bé xuất từ bản cũ, chưa có bảng tóm tắt; xem trang của bé phía sau.', { font: `26px ${THUONG}`, mau: MO, cao_dong: 38, sau: 10 });
  }
  s.doan(`Các trang sau lần lượt là tổng kết của từng bé: ${cac_be.map((be) => `${be.biet_danh} (${dich(`${be.trang.length} trang`)})`).join(', ')}.`,
    { font: `26px ${THUONG}`, mau: MO, cao_dong: 38, sau: 10 });
  const bia = await s.xong();
  const trang = [...bia, ...cac_be.flatMap((be) => be.trang)];
  const pdf = taoPdf(trang, { tieu_de: dich('Tổng kết cả lớp') });
  return {
    tep: new File([pdf], `${tenGach(dich('Tổng kết cả lớp'))}-${ngayTep(luc)}.pdf`, { type: 'application/pdf' }),
    bia: new Blob([bia[0].jpeg], { type: 'image/jpeg' }),
    so_be: cac_be.length,
    bo_qua,
  };
}
