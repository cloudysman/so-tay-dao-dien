// Bản đồ của một buổi (buổi 2: ngọn núi, buổi 3: đường tàu): mỗi điểm dừng một hoạt động. Tranh có bản tắt đèn nằm dưới và bản
// sáng đèn nằm trên; em làm tới đâu thì đường sáng tới đó. Điểm dừng mở theo thầy (Sổ lớp) hoặc khi em xong hoạt động trước.
import { lay, datNgay } from '../db.js';
import { h, icon, thongBao, chanChamTrong } from '../ui.js';
import { dich } from '../dich.js';
import { chuanBiTieng, nutTieng, keu } from '../am_thanh.js';
import { keuCanh } from '../tieng_canh.js';
import { lac, phaoGiay, itChuyenDong } from '../hieu_ung.js';
import { suKienBuoi, theoDoiBuoi, theoDoiDen } from '../mo_buoi.js';

// Vị trí trên tranh, theo %: --l, --t cho màn ngang; --l2, --t2 cho màn đứng.
export const viTri = (ngang, doc) => ({ '--l': `${ngang[0]}%`, '--t': `${ngang[1]}%`, '--l2': `${doc[0]}%`, '--t2': `${doc[1]}%` });

// Mặt nạ cho bản sáng đèn: các bầu dục chồng lên nhau dọc đường, từ điểm tu tới điểm den (đếm từ 0, -1 là đầu đường).
const matNa = ({ dau, co: [rong, cao], doan }, tu, den) => {
  const ds = tu < 0 ? [dau] : [];
  for (let i = Math.max(0, tu); i <= den; i++) ds.push(...doan(i));
  return ds.map(([x, y]) => `radial-gradient(ellipse ${rong}% ${cao}% at ${x.toFixed(2)}% ${y.toFixed(2)}%, #000 55%, transparent)`).join(', ');
};

// so, hoat_dong: buổi và danh sách hoạt động; tram: các hàm của tram.js (có thayMoi thì thẻ mời em đi cùng lớp tới ga thầy đang mở); ngang, doc: chỗ của từng điểm dừng trên tranh ngang, đứng;
// sang: { ngang, doc } mỗi bên { dau, co: [rộng, cao] của một bầu dục, doan(i): các điểm của đoạn đường tới điểm i };
// dangCho(): em đang chờ lời của thầy, bản đồ vẫn hỏi máy chủ; dauThe(): phần đứng đầu thẻ mời; banDong(ke): hình đi cùng em trên bản đồ; soMon(): số món hành trang đã có; chung: câu chữ của buổi; mung(): hiệu ứng lúc xong cả buổi.
export function taoBanDo({ so, hoat_dong, tram: { tramMo, tramXong, tramKe, thayDangMo, thayMoi = () => 0 }, ngang, doc, sang, dangCho = () => false, dauThe = () => null, banDong, soMon, thanhHanhTrang, chung, hinh_tiep, lop = '', mung = () => phaoGiay(140) }) {
  const so_tram = hoat_dong.length;
  const khoa_sang = `b${so}.ban_do.sang`; // số điểm dừng đã sáng đèn lần trước
  const haiMatNa = (tu, den) => ({ '--mn-ngang': matNa(sang.ngang, tu, den), '--mn-doc': matNa(sang.doc, tu, den) });
  const tramDangMo = () => hoat_dong.map((_, i) => tramMo(i + 1));

  // Đường sáng tới điểm em vừa tới; đoạn mới sáng lên từ từ.
  const veDuongSang = (toi) => {
    if (toi >= so_tram) return [h('div', { class: 'bd-sang het' })];
    const cu = Math.min(toi, Number(lay(khoa_sang)) || 0);
    if (cu !== toi) datNgay(khoa_sang, toi);
    return [cu > 0 ? h('div', { class: 'bd-sang', style: haiMatNa(-1, cu - 1) }) : null, toi > cu ? h('div', { class: 'bd-sang moi', style: haiMatNa(cu > 0 ? cu : -1, toi - 1) }) : null];
  };

  const veTram = (x, i, mo, ke) => {
    const xong = tramXong(x.id);
    const thuoc = { class: `bd-tram${xong ? ' xong' : mo ? ' mo' : ' khoa'}${i + 1 === ke ? ' ke' : ''} bd-tram-${i + 1}`, style: viTri(ngang[i], doc[i]) };
    const con = [h('span', { class: 'bd-nut' }, xong ? icon('star', { co: 30, to_mau: true }) : mo ? h('b', { text: String(i + 1) }) : icon('lock', { co: 24 })), h('span', { class: 'bd-ten', text: x.ngan || x.ga || x.ten })];
    return mo ? h('a', { ...thuoc, href: `#/b${so}/${x.id}`, 'aria-label': `${i + 1}. ${dich(x.ten)}${xong ? dich(', đã xong') : ''}` }, con)
      : h('button', { ...thuoc, type: 'button', 'aria-label': `${i + 1}. ${dich(x.ten)}${dich(', chưa mở')}`, on: { click: (e) => { lac(e.currentTarget.firstChild); thongBao(thayDangMo() ? chung.cho_thay : chung.chua_toi, { ms: 3200 }); } } }, con);
  };

  // Thẻ "Hoạt động tiếp theo"; làm hết rồi thì là lời mừng và nút sang bài về nhà. chung.chuyen: lời mở chuyện ở điểm đầu tiên.
  const veViec = (ke, mo_ke) => {
    const hd = hoat_dong[ke - 1];
    if (!ke) {
      return h('section', { class: 'bd-viec bd-dinh' }, dauThe(), h('p', { class: 'bd-viec-nho', text: chung.het_nho }), h('h2', { text: chung.het }), h('p', { text: chung.het_loi(soMon()) }),
        h('a', { class: 'nut nut-chinh nut-to moi-bam', href: `#/b/${so}/ve_nha` }, icon('pencil'), h('span', { text: 'Bài về nhà' })));
    }
    const den = thayMoi();
    const moi = den > ke && !tramXong(hoat_dong[den - 1].id) && hoat_dong[den - 1];
    if (moi) {
      return h('section', { class: 'bd-viec' }, dauThe(), h('p', { class: 'bd-viec-nho', text: chung.thay_moi }), h('h2', { text: moi.ga || moi.ten }),
        h('div', { class: 'bd-hai-nut' }, h('a', { class: 'nut nut-chinh nut-to moi-bam', href: `#/b${so}/${moi.id}` }, icon(hinh_tiep), h('span', { text: chung.di_cung(den) })),
          h('a', { class: 'nut nut-phu', href: `#/b${so}/${hd.id}` }, h('span', { text: chung.lam_not(ke) }))));
    }
    const mo_chuyen = ke === 1 && chung.chuyen;
    return h('section', { class: 'bd-viec' }, dauThe(),
      h('p', { class: 'bd-viec-nho', text: `${dich(chung.tiep_theo)} · ${ke}/${so_tram}` }),
      h('h2', { text: hd.ten }), h('p', { class: mo_chuyen ? 'bd-chuyen' : '', text: mo_chuyen || (mo_ke ? hd.phu : chung.cho_thay) }),
      mo_ke ? h('a', { class: 'nut nut-chinh nut-to moi-bam', href: `#/b${so}/${hd.id}` }, icon(hinh_tiep), h('span', { text: ke === 1 ? chung.vao : chung.tiep })) : null);
  };

  return function manBanDo() {
    const don = new Set();
    const thanh = thanhHanhTrang();
    const than = h('div', { class: 'bd-than' });
    const el = h('main', { class: `man man-b2 bd ${lop}`.trim() },
      h('header', { class: 'dau n2-dau' }, h('a', { class: 'nut nut-phu nut-tron', href: '#/', 'aria-label': 'Về trang chủ' }, icon('arrow_left')),
        h('div', { class: 'dau-chu' }, h('p', { class: 'dau-phu', text: `Buổi ${so}` }), h('h1', { class: 'tieu-de', tabindex: '-1', text: chung.ten })), nutTieng()),
      than, thanh.el);
    chuanBiTieng();

    let dung_theo_doi = null;
    let dang_theo = null; // cách hỏi máy chủ đang dùng
    const ve = () => {
      const ke = tramKe(); // 0: đã xong cả buổi
      const mo = tramDangMo();
      // Còn điểm chờ thầy mở thì máy hỏi thường xuyên. Thầy mở hết rồi vẫn hỏi, thưa hơn: thầy có thể đưa lớp về đầu buổi.
      const theo = ke && mo.includes(false) ? theoDoiDen : (ke && thayDangMo()) || dangCho() ? theoDoiBuoi : null;
      if (theo !== dang_theo) {
        dung_theo_doi?.();
        dung_theo_doi = theo?.();
        dang_theo = theo;
      }
      than.replaceChildren(veViec(ke, ke > 0 && mo[ke - 1]),
        h('div', { class: 'bd-nui' }, h('div', { class: 'bd-toi' }), ...veDuongSang(ke || so_tram).filter(Boolean), ...hoat_dong.map((x, i) => veTram(x, i, mo[i], ke)), banDong(ke)));
      thanh.ve();
      return { ke, mo, den: thayMoi() };
    };

    let truoc = ve();
    const nghe = () => {
      const nay = tramDangMo();
      if (nay.join() === truoc.mo.join() && thayMoi() === truoc.den) return;
      const nhieu_hon = nay.filter(Boolean).length > truoc.mo.filter(Boolean).length;
      truoc = ve();
      if (!nhieu_hon) return;
      keu('mo');
      keuCanh('bup');
      if (!than.querySelector('.bd-hai-nut')) thongBao(chung.thay_mo, { ms: 3200 }); // đã có thẻ mời của thầy thì thôi báo
    };
    suKienBuoi.addEventListener('den-doi', nghe);
    don.add(() => suKienBuoi.removeEventListener('den-doi', nghe));
    don.add(() => dung_theo_doi?.());
    if (!truoc.ke && !lay(`b${so}.ban_do.da_mung`)) {
      datNgay(`b${so}.ban_do.da_mung`, true);
      setTimeout(() => { if (el.isConnected) { mung(); keu('xong'); keuCanh('vo_tay'); } }, itChuyenDong() ? 0 : 900);
    }
    chanChamTrong(than, 400);
    return { el, ve, don_dep: () => don.forEach((fn) => fn()), theo_buoi: true };
  };
}
