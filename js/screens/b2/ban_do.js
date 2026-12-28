// Bản đồ buổi 2: ngọn núi có chín điểm dừng, mỗi điểm một hoạt động. Tranh có bản tắt đèn nằm dưới và bản sáng đèn nằm trên;
// em làm tới đâu thì đường lên núi sáng tới đó. Điểm dừng mở theo thầy (Sổ lớp) hoặc khi em xong hoạt động trước.
import { HOAT_DONG_B2, CHUNG } from '../../noi_dung_b2.js';
import { lay, datNgay } from '../../db.js';
import { h, icon, thongBao, chanChamTrong } from '../../ui.js';
import { dich } from '../../dich.js';
import { chuanBiTieng, nutTieng, keu } from '../../am_thanh.js';
import { keuCanh } from '../../tieng_canh.js';
import { lac, phaoGiay, itChuyenDong } from '../../hieu_ung.js';
import { suKienBuoi, theoDoiBuoi, theoDoiDen } from '../../mo_buoi.js';
import { tramMo, tramXong, tramKe, thayDangMo, hanhTrang } from '../../buoi2.js';
import { hinhB2, thanhHanhTrang } from './khung_b2.js';

// Tâm chín khoảng đất trống, theo % của tranh: ban_do_ngang (màn ngang), ban_do_doc (màn đứng).
const NGANG = [[12.25, 82], [24.84, 76.33], [40.31, 71.83], [55.25, 66], [42.69, 53.94], [52.66, 43.11], [68.12, 38.72], [82.09, 33.78], [74.78, 23.61]];
const DOC = [[19.44, 82.01], [44.31, 77.92], [74.81, 71.49], [54.4, 63.26], [26.9, 56.56], [22.22, 45.69], [50.19, 37.43], [74.03, 28.61], [52.27, 18.47]];
// Chỗ Pai và Mai đứng (điểm giữa hai chân) khi em sắp làm từng hoạt động, chọn để không che số và tên các điểm dừng.
// Chỗ thứ mười là đỉnh núi, lúc em đã xong cả chín.
const DUNG_NGANG = [[12, 74.5], [24.5, 69], [30.5, 72.5], [66.5, 69], [33.5, 63.5], [42.5, 45], [61, 35.5], [92, 36], [62.5, 27], [89.5, 22.5]];
const DUNG_DOC = [[19.5, 77], [31, 75], [79, 66.5], [71, 60.5], [47, 58], [42.5, 51], [33, 35.5], [78, 23.5], [31, 20.5], [76, 16.5]];
const SO_TRAM = HOAT_DONG_B2.length;
const KHOA_DUNG = 'b2.ban_do.dung'; // chỗ Pai và Mai đang đứng, để lần sau đi tiếp từ đó
const KHOA_SANG = 'b2.ban_do.sang'; // số điểm dừng đã sáng đèn lần trước

// Mặt nạ cho bản sáng đèn: các bầu dục chồng lên nhau dọc đường, từ điểm tu tới điểm den (đếm từ 0, -1 là chân núi).
function matNa(vi_tri, tu, den, rong, cao, chan) {
  const diem = [chan, ...vi_tri];
  const ds = tu < 0 ? [chan] : [];
  for (let i = Math.max(0, tu); i <= den; i++) {
    const [x0, y0] = diem[i];
    const [x1, y1] = diem[i + 1];
    for (const t of [1 / 3, 2 / 3, 1]) ds.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t]);
  }
  return ds.map(([x, y]) => `radial-gradient(ellipse ${rong}% ${cao}% at ${x.toFixed(2)}% ${y.toFixed(2)}%, #000 55%, transparent)`).join(', ');
}
const haiMatNa = (tu, den) => ({ '--mn-ngang': matNa(NGANG, tu, den, 8.5, 11, [16, 93]), '--mn-doc': matNa(DOC, tu, den, 13.5, 7, [22, 90]) });
const viTri = (i, ngang = NGANG, doc = DOC) => ({ '--l': `${ngang[i][0]}%`, '--t': `${ngang[i][1]}%`, '--l2': `${doc[i][0]}%`, '--t2': `${doc[i][1]}%` });
const choDung = (i) => viTri(i, DUNG_NGANG, DUNG_DOC);

export function manBanDo() {
  const don = new Set();
  const thanh = thanhHanhTrang();
  const than = h('div', { class: 'bd-than' });
  const el = h('main', { class: 'man man-b2 bd' },
    h('header', { class: 'dau n2-dau' }, h('a', { class: 'nut nut-phu nut-tron', href: '#/', 'aria-label': 'Về trang chủ' }, icon('arrow_left')),
      h('div', { class: 'dau-chu' }, h('p', { class: 'dau-phu', text: 'Buổi 2' }), h('h1', { class: 'tieu-de', tabindex: '-1', text: CHUNG.ten_nui })), nutTieng()),
    than, thanh.el);
  chuanBiTieng();

  // Đường sáng tới điểm em vừa tới; đoạn mới sáng lên từ từ.
  const veDuongSang = (sang) => {
    if (sang >= SO_TRAM) return [h('div', { class: 'bd-sang het' })];
    const cu = Math.min(sang, Number(lay(KHOA_SANG)) || 0);
    if (cu !== sang) datNgay(KHOA_SANG, sang);
    return [cu > 0 ? h('div', { class: 'bd-sang', style: haiMatNa(-1, cu - 1) }) : null, sang > cu ? h('div', { class: 'bd-sang moi', style: haiMatNa(cu > 0 ? cu : -1, sang - 1) }) : null];
  };

  // Pai và Mai đứng ở điểm em sắp làm; vừa xong một điểm thì đi bộ sang điểm sau.
  const veHaiBan = (ke) => {
    const toi = ke ? ke - 1 : SO_TRAM;
    const cu = lay(KHOA_DUNG);
    const tu = Number.isInteger(cu) && cu >= 0 && cu <= SO_TRAM ? cu : toi;
    const el_doi = h('div', { class: 'bd-doi', 'aria-hidden': 'true', style: choDung(tu) }, hinhB2(ke ? 'pai_leo' : 'pai_co'), hinhB2(ke ? 'mai_leo' : 'mai_mung'));
    if (cu !== toi) datNgay(KHOA_DUNG, toi);
    if (tu !== toi) {
      requestAnimationFrame(() => requestAnimationFrame(() => {
        el_doi.classList.add('di');
        for (const [ten, gia] of Object.entries(choDung(toi))) el_doi.style.setProperty(ten, gia);
      }));
    }
    return el_doi;
  };

  let dung_theo_doi = null;
  let dang_theo = null; // cách hỏi máy chủ đang dùng
  const ve = () => {
    const ke = tramKe(); // 0: đã xong cả chín
    const mo = HOAT_DONG_B2.map((_, i) => tramMo(i + 1));
    // Còn điểm chờ thầy mở thì máy hỏi thường xuyên. Thầy mở hết rồi vẫn hỏi, thưa hơn: thầy có thể đưa lớp về đầu buổi.
    const theo = !ke ? null : mo.includes(false) ? theoDoiDen : thayDangMo() ? theoDoiBuoi : null;
    if (theo !== dang_theo) {
      dung_theo_doi?.();
      dung_theo_doi = theo?.();
      dang_theo = theo;
    }
    const tram = HOAT_DONG_B2.map((x, i) => {
      const xong = tramXong(x.id);
      const thuoc = { class: `bd-tram${xong ? ' xong' : mo[i] ? ' mo' : ' khoa'}${i + 1 === ke ? ' ke' : ''} bd-tram-${i + 1}`, style: viTri(i) };
      const con = [h('span', { class: 'bd-nut' }, xong ? icon('star', { co: 30, to_mau: true }) : mo[i] ? h('b', { text: String(i + 1) }) : icon('lock', { co: 24 })), h('span', { class: 'bd-ten', text: x.ten })];
      return mo[i] ? h('a', { ...thuoc, href: `#/b2/${x.id}`, 'aria-label': `${i + 1}. ${dich(x.ten)}${xong ? dich(', đã xong') : ''}` }, con)
        : h('button', { ...thuoc, type: 'button', 'aria-label': `${i + 1}. ${dich(x.ten)}${dich(', chưa mở')}`, on: { click: (e) => { lac(e.currentTarget.firstChild); thongBao(thayDangMo() ? CHUNG.cho_thay : CHUNG.chua_toi, { ms: 3200 }); } } }, con);
    });

    const hd = HOAT_DONG_B2[ke - 1];
    const mo_ke = ke > 0 && mo[ke - 1];
    const viec = h('section', { class: ke ? 'bd-viec' : 'bd-viec bd-dinh' },
      h('p', { class: 'bd-viec-nho', text: ke ? `${dich(CHUNG.tiep_theo)} · ${ke}/${SO_TRAM}` : CHUNG.nui_xong }),
      h('h2', { text: ke ? hd.ten : 'Đỉnh núi!' }), h('p', { text: ke ? (mo_ke ? hd.phu : CHUNG.cho_thay) : CHUNG.nui_xong_loi(hanhTrang().filter(Boolean).length) }),
      ke ? (mo_ke ? h('a', { class: 'nut nut-chinh nut-to moi-bam', href: `#/b2/${hd.id}` }, icon('mountain'), h('span', { text: ke === 1 ? CHUNG.vao_nui : CHUNG.leo_tiep })) : null)
        : h('a', { class: 'nut nut-chinh nut-to moi-bam', href: '#/b/2/ve_nha' }, icon('pencil'), h('span', { text: 'Bài về nhà' })));
    than.replaceChildren(viec, h('div', { class: 'bd-nui' }, h('div', { class: 'bd-toi' }), ...veDuongSang(ke ? ke : SO_TRAM).filter(Boolean), ...tram, veHaiBan(ke)));
    thanh.ve();
    return { ke, mo };
  };

  let truoc = ve();
  const nghe = () => {
    const nay = HOAT_DONG_B2.map((_, i) => tramMo(i + 1));
    if (nay.join() === truoc.mo.join()) return;
    const nhieu_hon = nay.filter(Boolean).length > truoc.mo.filter(Boolean).length;
    truoc = ve();
    if (!nhieu_hon) return;
    keu('mo');
    keuCanh('bup');
    thongBao(CHUNG.thay_mo, { ms: 3200 });
  };
  suKienBuoi.addEventListener('den-doi', nghe);
  don.add(() => suKienBuoi.removeEventListener('den-doi', nghe));
  don.add(() => dung_theo_doi?.());
  if (!truoc.ke && !lay('b2.ban_do.da_mung')) {
    datNgay('b2.ban_do.da_mung', true);
    setTimeout(() => { if (el.isConnected) { phaoGiay(140); keu('xong'); keuCanh('vo_tay'); } }, itChuyenDong() ? 0 : 900);
  }
  chanChamTrong(than, 400);
  return { el, don_dep: () => don.forEach((fn) => fn()), theo_buoi: true };
}
