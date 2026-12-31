// Hoạt động 8 (slide trang 26): năm tiêu chí, mỗi lần một đèn. Máy đếm sẵn số toa, số nơi, số nhân vật; em xem rồi bấm "Đủ rồi" hoặc "Sửa ngay"
// (tới đúng toa cần sửa). Sáng đủ năm đèn thì mời thầy; thầy đóng dấu từ Sổ lớp hoặc ngay trên máy này. Lúc chờ, em tập kể một toa.
import { KIEM_DINH, DOAN_TAU } from '../../noi_dung_b3.js';
import { h, nut, giuDeMo } from '../../ui.js';
import { cuaEm } from '../../dich.js';
import { keu } from '../../am_thanh.js';
import { keuCanh } from '../../tieng_canh.js';
import { chuyenDong, cuonToi, lapLanh } from '../../hieu_ung.js';
import { nay, rungNhe } from '../../hieu_ung_b3.js';
import { suKienNop } from '../../nop_ket_qua.js';
import { theoDoiDen } from '../../mo_buoi.js';
import { cauToa, docTau, docTT, dongDauTaiCho, loiThay, luuTau, luuTT, moiThayXem, noiTau, nvPhu, soChang, suaToa, thieuCua, trangThaiDuyet, viecThay } from '../../buoi3.js';
import { dongGui, hinhB3, khoAnh, khungB3, loiNhac } from './khung_b3.js';
import { dauTau, taoSan, toaCuaEm } from './tau.js';
import { moTau, moiLapTau } from './mo_tau.js';
import { tapKe } from './tap_ke.js';

const TIEU_CHI = KIEM_DINH.tieu_chi;
const CHO_SANG = 620; // ms: thấy đèn sáng rồi mới sang tiêu chí sau
const GIU = 2000; // ms: thầy nhấn giữ để đóng dấu

const soThu = (tau, loc) => tau.toa.map((t, i) => (loc(t) ? i + 1 : 0)).filter(Boolean);
// Máy hỏi vì sao có chuyện ở toa của chặng Giải quyết (không có thì toa thứ hai). Câu Làm gì? của toa ấy đã nêu lý do, hoặc em đã viết lại câu ấy
// sau khi máy hỏi (ly_do), thì thôi hỏi.
const NEU_LY_DO = /(^|[\s,])(vì|bởi|nên|because|since|so that)\s|, so\s/i;
const toaHoi = (tau) => tau.toa.find((t, i) => i > 0 && t.chang === 'p3') || tau.toa[1];
const coLyDo = (t) => { const { ly_do } = docTT('kiem-dinh'); return NEU_LY_DO.test(t.lam) || (ly_do?.toa === t.id && ly_do.lam !== t.lam); };
// Những gì máy đếm sẵn cho từng tiêu chí: [câu, đã ổn chưa, mã toa đang chờ em viết lý do].
const DEM = {
  chang: (tau) => [KIEM_DINH.so_chang(soChang(tau), tau.toa.length), soChang(tau) === 4],
  noi: (tau) => {
    const thieu = soThu(tau, (t) => thieuCua(t).length);
    if (thieu.length) return [KIEM_DINH.den_thieu(thieu.join(', '), thieu.length > 1), false];
    const t = toaHoi(tau);
    const so = tau.toa.indexOf(t) + 1;
    return coLyDo(t) ? [KIEM_DINH.noi_du(so), true] : [KIEM_DINH.noi_hoi(so), true, t.id];
  },
  tet: (tau) => { const ds = soThu(tau, (t) => t.tet); return ds.length ? [KIEM_DINH.tet_o(ds.join(', '), ds.length > 1), true] : [KIEM_DINH.chon_tet, false]; },
  viec: (tau) => { const trong = soThu(tau, (t) => !t.lam); return trong.length ? [KIEM_DINH.viec_trong(trong.join(', '), trong.length > 1), false] : [KIEM_DINH.viec_nhac, true]; },
  suc: (tau) => { const [noi, nv] = [noiTau(tau).length, nvPhu() ? 2 : 1]; return [KIEM_DINH.suc(noi, nv), noi <= 4]; },
};

export function manKiemDinh() {
  const k = khungB3('kiem-dinh');
  const kho = khoAnh(k);
  const luu = (moi, gui = false) => luuTT('kiem-dinh', moi, { gui });

  const hangDen = (dang, khiChon) => h('ol', { class: 'b3-nam-den' }, TIEU_CHI.map((x, i) => {
    const dat = docTT('kiem-dinh').dat?.[x.id];
    return h('li', { class: i === dang ? 'dang' : '' }, h('button', { type: 'button', 'aria-label': x.ten, 'aria-current': i === dang ? 'step' : undefined, on: { click: () => khiChon(i) } },
      hinhB3(dat === true ? 'den_xanh' : dat === false ? 'den_vang' : 'den_tat'), h('span', { text: x.ngan })));
  }));

  // Từng tiêu chí: chạm một toa để đọc lại toa ấy; ở tiêu chí về Tết thì chạm là đánh dấu toa có Tết; toa máy đang hỏi lý do thì chạm là mở ra viết.
  const manHoi = (i) => {
    let tau = docTau();
    const x = TIEU_CHI[i];
    let chon = '';
    const den = hangDen(i, manHoi);
    const san = taoSan();
    const loi = h('p', { class: 'b3-dem-san' });
    const doc = h('p', { class: 'b3-doc-toa', role: 'status' });
    const xe = new Map();
    const toa_hoi = DEM[x.id](tau)[2];
    const veDem = () => {
      const [cau, on] = DEM[x.id](tau);
      loi.replaceChildren(hinhB3(on && !toa_hoi ? 'den_xanh' : 'den_vang'), h('b', { text: cau }));
      du.disabled = x.id === 'tet' && !tau.toa.some((t) => t.tet);
      du.classList.toggle('moi-bam', on && !du.disabled && !toa_hoi);
    };
    const docToa = (id) => {
      const t = tau.toa.find((y) => y.id === id);
      doc.replaceChildren(h('b', { text: DOAN_TAU.toa(tau.toa.indexOf(t) + 1) }), ' ', cuaEm(cauToa(t, tau) || '…'));
    };
    const diSua = (id) => {
      const lam = tau.toa.find((t) => t.id === id)?.lam;
      luu({ dat: { ...docTT('kiem-dinh').dat, [x.id]: false }, ...(toa_hoi && id === toa_hoi && { ly_do: { toa: id, lam } }) }, true);
      moTau(id);
    };
    const cham = (id) => {
      if (sua.disabled) return; // vừa bấm Đủ rồi, đang sang tiêu chí sau
      if (id === toa_hoi) { diSua(id); return; }
      const t = tau.toa.find((y) => y.id === id);
      chon = id;
      if (x.id === 'tet') {
        tau = suaToa(tau, id, { tet: !t.tet });
        luuTau(tau);
        xe.get(id).classList.toggle('co-tet', !t.tet);
      }
      veDem();
      xe.forEach((el, ma) => { el.classList.toggle('dang-chon', ma === id); el.setAttribute('aria-pressed', String(x.id === 'tet' ? tau.toa.find((y) => y.id === ma).tet : ma === id)); });
      docToa(id);
      nay(xe.get(id));
      keu('lat');
    };
    tau.toa.forEach((t) => {
      const el = toaCuaEm(kho, tau, t, { the: 'button', lop: t.tet ? 'co-tet' : '', thuoc: { type: 'button', on: { click: () => cham(t.id) } } });
      el.append(hinhB3('g_mai_1', 'b3-hoa-tet'));
      xe.set(t.id, el);
    });
    san.dat(dauTau(), [...xe.values()]);
    const sua = nut(KIEM_DINH.sua, { bieu_tuong: 'pencil', lop: 'nut-to', on: () => diSua(chon || toa_hoi || tau.toa.find((t) => (x.id === 'viec' ? !t.lam : thieuCua(t).length))?.id || null) });
    const du = nut(KIEM_DINH.du, { bieu_tuong: 'check', kieu: 'chinh', lop: 'nut-to', on: () => {
      luu({ dat: { ...docTT('kiem-dinh').dat, [x.id]: true } }, true);
      [sua, du].forEach((y) => { y.disabled = true; });
      const bong = den.children[i].querySelector('img');
      bong.src = 'img/b3n/den_xanh.webp';
      chuyenDong(bong, [{ transform: 'scale(1)' }, { transform: 'scale(1.35)' }, { transform: 'scale(1)' }], 380);
      lapLanh(den.children[i], 10);
      keu('dung');
      const hen = setTimeout(ve, CHO_SANG);
      k.don.add(() => clearTimeout(hen));
    } });
    k.ve(den, h('section', { class: 'the b3-tieu-chi' }, h('h2', { text: x.ten }), h('p', { text: x.goi }), loi), san.el, doc, h('div', { class: 'n2-duoi' }, loiNhac('mai_bang', x.id === 'tet' ? KIEM_DINH.chon_tet : KIEM_DINH.dau).el, h('div', { class: 'hang-nut' }, sua, du)));
    veDem();
    if (!toa_hoi) return;
    docToa(toa_hoi);
    xe.get(toa_hoi).classList.add('dang-hoi');
    requestAnimationFrame(() => san.toi(xe.get(toa_hoi), false));
  };

  // Sân ga trước trạm: đèn đỏ, thanh chắn. mo: đèn xanh, thanh chắn nâng lên và tàu chạy qua.
  const congTram = (mo, lop = '') => {
    const tau = docTau();
    const san = taoSan(`tram${mo ? ' mo' : ''} ${lop}`);
    san.dat(dauTau(), tau.toa.map((t) => toaCuaEm(kho, tau, t)));
    san.cuon.firstChild.append(h('div', { class: 'b3-cong', 'aria-hidden': 'true' }, hinhB3(mo ? 'den_xanh_ga' : 'den_do', 'b3-cot-den'), hinhB3('thanh_chan', 'b3-chan')));
    if (mo) { san.chay(true); san.dao(); }
    return san;
  };
  // Việc của thầy trên máy em: một dòng nhỏ đứng sau mọi nút của em (css).
  const dongDau = () => {
    const giu = nut(KIEM_DINH.tai_cho_giu, { bieu_tuong: 'lock', lop: 'nut-giu' });
    giuDeMo(giu, GIU, () => { dongDauTaiCho(); ve(); });
    return h('section', { class: 'b3-tai-cho' }, h('p', { text: KIEM_DINH.tai_cho }), giu);
  };
  const moiThay = () => { moiThayXem(); keuCanh('tau'); ve(); };

  // Thầy vừa mở khoá thì việc đầu tiên là sửa tàu. Em đã mở tàu ra rồi (da_mo) thì nút chính là mời thầy xem lại.
  const manMoi = () => {
    const mo = trangThaiDuyet() === 'mo';
    const sua_truoc = mo && docTT('kiem-dinh').da_mo !== loiThay().luc;
    const [chinh, phu] = [{ kieu: 'chinh', lop: 'nut-to moi-bam' }, { lop: 'nut-to' }];
    const moi = nut(KIEM_DINH.gui, { bieu_tuong: 'user', ...(sua_truoc ? phu : chinh), on: moiThay });
    const sua = mo ? nut(KIEM_DINH.toi_sua_chung, { bieu_tuong: 'pencil', ...(sua_truoc ? chinh : phu), on: () => { luu({ da_mo: loiThay().luc }); moTau(); } }) : null;
    k.ve(hangDen(-1, manHoi), congTram(false).el, h('div', { class: 'n2-duoi' }, loiNhac('mai_dap_dau', mo ? KIEM_DINH.mo_khoa : KIEM_DINH.du_nam, 'dung').el, h('div', { class: 'hang-nut' }, sua_truoc ? [moi, sua] : [sua, moi])));
  };

  // Đang chờ thầy: nói rõ bài đang ở đâu, em tập kể một toa hoặc đi tiếp. Máy chủ nhận bài rồi mới báo thầy sắp xem tới.
  const manCho = () => {
    const nhac = loiNhac('mai_dong_ho', KIEM_DINH.ke_cho);
    const dong = dongGui('kiem-dinh', { khi_nhan: () => nhac.hien('mai_dong_ho', KIEM_DINH.da_gui) });
    k.ve(congTram(false, 'cho').el, h('div', { class: 'n2-duoi' }, nhac.el, h('div', { class: 'hang-nut' }, nut(KIEM_DINH.di_tiep, { bieu_tuong: 'chevron_right', kieu: 'chinh', lop: 'nut-to', on: ketCho }))), dong, tapKe(kho, { khi_ke: (id) => luu({ ke: id }) }), dongDau());
  };

  const manSua = () => {
    const { viec, toa } = viecThay();
    const tau = docTau();
    const so = toa ? tau.toa.findIndex((t) => t.id === toa) + 1 : 0;
    const gui_lai = nut(KIEM_DINH.gui_lai, { bieu_tuong: 'repeat', lop: 'nut-to', on: moiThay });
    k.ve(h('section', { class: 'the b3-viec-sua' }, hinhB3('ghim_do'), h('div', {}, h('h2', { text: KIEM_DINH.con_viec }), so ? h('b', { class: 'b3-viec-toa', text: DOAN_TAU.toa(so) }) : null, h('p', {}, cuaEm(viec))), so ? toaCuaEm(kho, tau, tau.toa[so - 1]) : null),
      h('div', { class: 'n2-duoi' }, loiNhac('mai_gio_dau', KIEM_DINH.ve_nha).el, h('div', { class: 'hang-nut' }, gui_lai, nut(so ? KIEM_DINH.toi_sua : KIEM_DINH.toi_sua_chung, { bieu_tuong: 'pencil', kieu: 'chinh', lop: 'nut-to moi-bam', on: () => moTau(toa) }))), dongDau());
  };

  const manDuyet = () => {
    const { luc } = loiThay();
    const moi = docTT('kiem-dinh').mung !== luc;
    const dau = hinhB3('con_dau', 'b3-con-dau');
    const da = h('p', { class: 'b3-da-duyet' }, dau, h('b', { text: KIEM_DINH.duyet }));
    if (moi) luu({ mung: luc });
    k.xong({ tieu_de: KIEM_DINH.xong, moi, noi_dung: [congTram(true).el, da] });
    if (!moi) return;
    chuyenDong(dau, [{ transform: 'translateY(-170%) rotate(-14deg) scale(1.5)', opacity: 0 }, { transform: 'none', opacity: 1, offset: 0.6 }, { transform: 'translateY(-14%)' }, { transform: 'none' }], 620, 'ease-in').then(() => { keuCanh('cop'); rungNhe(k.than); });
    keuCanh('tau');
  };
  const ketCho = () => k.xong({ tieu_de: KIEM_DINH.xong_nha, hinh: 'mai_dong_ho', cac_mon: [], cau_noi: KIEM_DINH.noi_cho, noi_dung: [congTram(false).el, dongGui('kiem-dinh')], xem_lai: ve });

  const ve = () => {
    const tau = docTau();
    if (!tau) { k.ve(moiLapTau()); return; }
    const tt = trangThaiDuyet();
    const con = TIEU_CHI.findIndex((x) => docTT('kiem-dinh').dat?.[x.id] !== true);
    if (tt === 'duyet') manDuyet();
    else if (tt === 'sua') manSua();
    else if (tt === 'cho') manCho();
    else if (con >= 0) manHoi(con);
    else manMoi();
  };
  ve();

  // Lời của thầy vừa về tới máy: vẽ lại ngay.
  const thayBao = () => { ve(); cuonToi(k.than); };
  suKienNop.addEventListener('duyet', thayBao);
  k.don.add(() => suKienNop.removeEventListener('duyet', thayBao));
  k.don.add(theoDoiDen());
  return k;
}
