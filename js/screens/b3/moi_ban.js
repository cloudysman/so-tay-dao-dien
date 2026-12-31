// Mời bạn xem tàu: màn phủ kín, bạn không sửa được bài. Bạn đặt một ngôi sao trước, rồi mới chỉ chỗ muốn nghe kể thêm. Học qua mạng
// (qua_mang) thì máy vẫn ở tay chủ tàu: chủ tàu chia sẻ màn hình, hỏi bạn rồi chạm giúp. Xong thì trả về { sao, hoi, gi }; đóng giữa chừng
// thì trả về null.
import { HANH_KHACH, BON_HOI } from '../../noi_dung_b3.js';
import { h, nut, chanChamTrong, moLopPhu } from '../../ui.js';
import { keu } from '../../am_thanh.js';
import { keuCanh } from '../../tieng_canh.js';
import { chuyenDong } from '../../hieu_ung.js';
import { nhomChon, loiNhac, hinhB3 } from './khung_b3.js';
import { dauTau, taoSan, toaCuaEm } from './tau.js';

const CHO_XEM = 900; // ms: thấy nhãn dán xuống rồi mới sang câu sau

export function moiBanXem(kho, tau, { qua_mang = false } = {}) {
  const LOI = qua_mang ? { ...HANH_KHACH, ...HANH_KHACH.mang } : HANH_KHACH;
  return new Promise((ok) => {
    const dong = (kq) => {
      lp.dong();
      ok(kq);
    };
    const lp = moLopPhu('b3-moi-ban', { nhan: HANH_KHACH.moi, khi_roi_man: () => dong(null) });
    const kq = { sao: '', hoi: '', gi: '' };
    const san = taoSan();
    const xe = tau.toa.map((t, i) => toaCuaEm(kho, tau, t, { the: 'button', thuoc: { type: 'button', 'aria-label': HANH_KHACH.toa(i + 1), on: { click: () => cham(t, i) } } }));
    san.dat(dauTau(), xe);
    const loi = loiNhac('pai_chi_duong', LOI.khen_nhac);
    const tieu = h('h2', { class: 'n2-cau-to', text: LOI.khen });
    const duoi = h('div', { class: 'b3-moi-duoi' });
    let luot = 'sao';
    let dang_cho = false;
    const danNhan = (xe_toa, hinh) => {
      const nhan = hinhB3(hinh, `b3-nhan-dan ${luot}`);
      xe_toa.append(nhan);
      chuyenDong(nhan, [{ transform: 'translateY(-140%) scale(1.7) rotate(-20deg)', opacity: 0 }, { transform: 'scale(.92) rotate(4deg)', opacity: 1, offset: 0.7 }, { transform: 'none', opacity: 1 }], 420, 'ease-in').then(() => keuCanh('cop'));
    };
    const sang = (viec) => {
      dang_cho = true;
      setTimeout(() => { dang_cho = false; if (lp.el.isConnected) { viec(); chanChamTrong(lp.el); } }, CHO_XEM);
    };
    const hoi2 = () => {
      luot = 'hoi';
      tieu.replaceWith(tieu_2);
      loi.hien('mai_gai_dau', LOI.hoi_nhac);
      duoi.replaceChildren(loi.el, nut(HANH_KHACH.ro_het, { bieu_tuong: 'check', lop: 'nut-to', on: () => { kq.hoi = 'ro'; ket(); } }));
    };
    const tieu_2 = h('h2', { class: 'n2-cau-to', text: LOI.hoi });
    const hoi3 = () => {
      luot = '';
      loi.hien('mai_gai_dau', LOI.hoi_gi);
      duoi.replaceChildren(loi.el, nhomChon({ nhan: LOI.hoi_gi, ds: BON_HOI, lop: 'n2-doan-4 b3-thieu', khi_doi: (id) => { kq.gi = id; ket(); } }).el);
    };
    const ket = () => {
      luot = '';
      keu('xong');
      loi.hien('hai_ban_mung', LOI.tra_loi, 'dung');
      duoi.replaceChildren(loi.el, nut(LOI.tra, { bieu_tuong: qua_mang ? 'chevron_right' : 'device_ipad', kieu: 'chinh', lop: 'nut-to moi-bam', on: () => dong(kq) }));
      chanChamTrong(duoi);
    };
    const cham = (t, i) => {
      if (dang_cho || !luot) return;
      if (luot === 'sao') {
        kq.sao = t.id;
        danNhan(xe[i], 'nhan_sao');
        sang(hoi2);
      } else {
        kq.hoi = t.id;
        danNhan(xe[i], 'nhan_hoi');
        sang(hoi3);
      }
    };
    duoi.append(loi.el, nut(HANH_KHACH.thoi, { bieu_tuong: 'x', on: () => dong(null) }));
    lp.el.append(tieu, san.el, duoi);
  });
}
