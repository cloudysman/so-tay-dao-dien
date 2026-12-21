// PDF tổng kết bài làm trên máy này, để bố mẹ, thầy gửi cho nhau hoặc in ra.
// Trang đầu: biệt danh, giờ xuất, số sao, từng hoạt động đã xong hay chưa kèm kết quả ngắn. Sau đó: chi tiết trò chơi
// buổi 1 (lượt chơi đầu làm số chính, lượt gần nhất ghi kèm), câu của lớp ở Túi mù, rồi ảnh bài làm các hoạt động có
// chữ, tranh. Chữ vẽ lên canvas nên tiếng Việt hiện đúng ở mọi máy; mỗi trang là một ảnh JPEG (xem pdf.js).
// Không dùng chữ "sai": thẻ em phải đặt lại ghi là "cần thử thêm".
import { BUOI, TANG } from './content.js';
import { DO_VUI, TANG_NAO, AI_LAM, TUI_MU } from './noi_dung_b1.js';
import { lay } from './db.js';
import { tienDo, tongSao, khoaXong } from './tien_do.js';
import { docDapAn } from './ket_qua.js';
import { chiaDong, veAvatar, veAnhBaiLam } from './export.js';
import { ngayHomNay, veBieuTuong } from './ui.js';
import { taoPdf } from './pdf.js';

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
const boDau = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
const tenTep = (biet_danh, d) => {
  const ten = boDau(biet_danh).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'be';
  return `tong-ket-${ten}-${d.getFullYear()}-${hai(d.getMonth() + 1)}-${hai(d.getDate())}.pdf`;
};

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
    ctx.fillText(chan_trang, LE, CAO - 56);
    const chu_so = `Trang ${so}`;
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

  // Đoạn chữ xuống dòng theo bề rộng; mỗi dòng tự sang trang nếu hết chỗ.
  const doan = (chu, { font = `30px ${THUONG}`, mau = THAN, cao_dong = 44, x = LE, rong = RONG_CHU, sau = 0 } = {}) => {
    for (const d of doDong(chu, font, rong)) {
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
    const dong = doDong(chu, font, RONG_CHU - 56);
    const dong_phu = phu ? doDong(phu, `27px ${DAM}`, RONG_CHU - 56) : [];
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

  // Một hàng trong bảng tổng kết: tên hoạt động, nhãn tình trạng bên phải, kết quả ngắn bên dưới.
  const hang = (ten, tinh_trang, ket_qua) => {
    const rong_nhan = 300;
    const font_ten = `31px ${DAM}`;
    const font_kq = `28px ${THUONG}`;
    const dong_ten = doDong(ten, font_ten, RONG_CHU - rong_nhan - 60);
    const dong_kq = ket_qua ? doDong(ket_qua, font_kq, RONG_CHU - 48) : [];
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
    const w = Math.min(rong_nhan, ctx.measureText(tinh_trang.chu).width + 36);
    const x = LE + RONG_CHU - 24 - w;
    ctx.fillStyle = xong ? '#D1FAE5' : tinh_trang.do_dang ? '#FFEDD5' : '#E2E8F0';
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y + 22, w, 44, 22);
    else ctx.rect(x, y + 22, w, 44);
    ctx.fill();
    ctx.fillStyle = xong ? XANH : tinh_trang.do_dang ? CAM : MO;
    ctx.textBaseline = 'middle';
    ctx.fillText(tinh_trang.chu, x + 18, y + 45);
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

  return {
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

const demDung = (luot) => luot.muc.filter((m) => (Array.isArray(m.sai) ? m.sai.length === 0 : m.dung === true)).length;

// Câu ngắn cho một lượt: "Đúng ngay lần đầu 10/13 thẻ" (lượt chưa xong thì ghi số đã làm).
function tomLuot(luot, tong, don_vi) {
  const da_lam = luot.muc.length;
  const dung = demDung(luot);
  const chua_xong = da_lam < tong ? ` (đã làm ${da_lam}/${tong} ${don_vi})` : '';
  return `${dung}/${da_lam} ${don_vi}${chua_xong}`;
}

const TONG_TRO = { 'do-vui': [DO_VUI.cau.length, 'câu'], 'tang-nao': [TANG_NAO.the.length, 'thẻ'], 'ai-lam': [AI_LAM.the.length, 'thẻ'] };

function cauTuiMu() {
  const tt = lay('b1.tui-mu.trang_thai');
  const loai = ['nhan_vat', 'lam_gi', 'o_dau'];
  if (!tt?.chon || !loai.every((l) => Number.isInteger(tt.chon[l]) && TUI_MU[l][tt.chon[l]])) return null;
  const [nv, lam, noi] = loai.map((l) => TUI_MU[l][tt.chon[l]].ten);
  const cau = TUI_MU.cau_lop(nv, lam, noi).join('');
  const ten = { nhan_vat: nv, lam_gi: lam, o_dau: noi };
  const soi = Array.isArray(tt.soi) ? TUI_MU.soi_loi.map((f, j) => ({ hoi: f(ten), kq: tt.soi[j] })) : [];
  return { cau, soi };
}

function ketQuaTroChoi(hd) {
  const xong = lay(khoaXong(1, hd.id)) === true;
  const da = TONG_TRO[hd.id] ? docDapAn(hd.id) : null;
  let ket_qua = '';
  if (da) {
    const [tong, don_vi] = TONG_TRO[hd.id];
    ket_qua = `Đúng ngay lần đầu: ${tomLuot(da.lan_dau, tong, don_vi)}.`;
    if (da.so_luot > 1 && da.gan_nhat && da.gan_nhat.bat_dau !== da.lan_dau.bat_dau) {
      ket_qua += ` Chơi ${da.so_luot} lượt, lượt gần nhất: ${tomLuot(da.gan_nhat, tong, don_vi)}.`;
    }
  } else if (TONG_TRO[hd.id] && xong) {
    ket_qua = 'Đã xong, chưa có chi tiết (bé chơi trước khi app ghi đáp án).';
  } else if (hd.id === 'tui-mu') {
    const tm = cauTuiMu();
    if (tm) ket_qua = `Câu của lớp: ${tm.cau}`;
  }
  const do_dang = !xong && (!!da || (hd.id === 'tui-mu' && !!cauTuiMu()));
  return { tinh_trang: { chu: xong ? 'Đã xong' : do_dang ? 'Đang làm' : 'Chưa làm', xong, do_dang }, ket_qua };
}

function ketQuaHoatDong(so, hd) {
  const td = tienDo(so, hd);
  if (td.sao) return { tinh_trang: { chu: 'Đã xong', xong: true }, ket_qua: '' };
  if (td.xong > 0) return { tinh_trang: { chu: `Đã làm ${td.xong}/${td.tong}`, do_dang: true }, ket_qua: '' };
  return { tinh_trang: { chu: 'Chưa làm' }, ket_qua: '' };
}

// ----- Tạo PDF -----

export async function xuatPdfTongKet() {
  await Promise.all([document.fonts?.load(`40px ${TIEU_DE}`), document.fonts?.load(`30px ${DAM}`)]).catch(() => {});
  const ho_so = lay('ho_so') || {};
  const biet_danh = String(ho_so.biet_danh || '').trim() || 'chưa có biệt danh';
  const luc = new Date();
  const s = taoSo(`Sổ tay đạo diễn · Tổng kết bài làm của ${biet_danh}`);

  // Trang đầu
  const ctx = s.ctx;
  veAvatar(ctx, ho_so.avatar, LE + 70, LE + 70, 70);
  ctx.textBaseline = 'top';
  ctx.fillStyle = CAM;
  ctx.font = `30px ${DAM}`;
  ctx.fillText('Sổ tay đạo diễn · Lớp phim hoạt hình P-AI', LE + 170, LE + 6);
  ctx.fillStyle = THAN;
  ctx.font = `60px ${TIEU_DE}`;
  ctx.fillText('Tổng kết bài làm', LE + 170, LE + 46);
  s.y = LE + 170;
  s.doan(`Đạo diễn: ${biet_danh}`, { font: `38px ${DAM}`, cao_dong: 52 });
  s.doan(`Xuất lúc ${hai(luc.getHours())}:${hai(luc.getMinutes())} ngày ${ngayHomNay(luc)}. Bé có ${tongSao()} ngôi sao.`,
    { font: `29px ${THUONG}`, mau: MO, sau: 6 });
  s.doan('"Đúng ngay lần đầu" là số câu, số thẻ bé làm đúng ở lần thử đầu tiên của lượt chơi đầu.',
    { font: `26px ${THUONG}`, mau: MO, cao_dong: 38, sau: 8 });

  // Buổi chưa làm gì (trừ buổi 1) chỉ ghi một dòng, đỡ dài tệp.
  const da_mo = BUOI.filter((b) => b.hoat_dong);
  const coLam = (b) => b.hoat_dong.some((hd) => (hd.tro_choi
    ? lay(khoaXong(b.so, hd.id)) === true || !!(TONG_TRO[hd.id] && docDapAn(hd.id)) || (hd.id === 'tui-mu' && !!cauTuiMu())
    : tienDo(b.so, hd).xong > 0));
  const chua_lam = da_mo.filter((b) => b.so !== 1 && !coLam(b)).map((b) => b.so);
  for (const b of da_mo) {
    if (chua_lam.includes(b.so)) continue;
    s.tieuDe(`Buổi ${b.so}. ${b.ten}`, { co: 36 });
    for (const hd of b.hoat_dong) {
      const kq = hd.tro_choi ? ketQuaTroChoi(hd) : ketQuaHoatDong(b.so, hd);
      s.hang(hd.ten, kq.tinh_trang, kq.ket_qua);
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
      const chon = Array.isArray(m.chon) && m.chon.length ? m.chon.join(', ') : 'chưa chọn';
      const dap_an = Array.isArray(m.dap_an) ? m.dap_an.join(', ') : '';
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
      const cho = tenCho(m.dung);
      if (Array.isArray(m.sai) && m.sai.length) {
        s.dongDau(`${m.chu} → ${cho}`, { kieu: 'thu', phu: `Cần thử thêm. Bé đặt thử: ${m.sai.map(tenCho).join(', ')}.` });
      } else {
        s.dongDau(`${m.chu} → ${cho}`, { kieu: 'dung' });
      }
    }
  };
  if (tang_nao) chiTietThe('Tầng nào đây?', tang_nao, (id) => TANG[id]?.ten || id);
  if (ai_lam) chiTietThe('Ai làm việc này?', ai_lam, (id) => AI_LAM.o.find((x) => x.id === id)?.ten || id);
  if (tui_mu) {
    s.tieuDe('Túi mù (cả lớp làm chung)', { co: 36 });
    s.doan(`Câu của lớp: ${tui_mu.cau}`, { sau: 6 });
    for (const x of tui_mu.soi) {
      if (x.kq === true) s.dongDau(`${x.hoi}: Đúng`, { kieu: 'dung' });
      else if (x.kq === false) s.dongDau(`${x.hoi}: Chưa đúng`, { kieu: 'thu' });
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
        s.doan(`Buổi ${b.so}, ${hd.ten}: chưa vẽ được ảnh bài làm, thầy xem trực tiếp trên máy của bé.`, { mau: MO, sau: 12 });
        continue;
      }
      s.anh(nguon);
      nguon.width = 0;
      nguon.height = 0;
    }
  }

  const trang = await s.xong();
  const pdf = taoPdf(trang, { tieu_de: `Tổng kết bài làm của ${biet_danh}`, biet_danh });
  return {
    tep: new File([pdf], tenTep(biet_danh, luc), { type: 'application/pdf' }),
    bia: new Blob([trang[0].jpeg], { type: 'image/jpeg' }),
    so_trang: trang.length,
  };
}
