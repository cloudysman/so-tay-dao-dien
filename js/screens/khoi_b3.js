// Các khối của bài về nhà buổi 3 (slide trang 28):
//   tau       đoàn tàu của em: việc thầy đã ghi, ảnh bối cảnh vừa về, nút mở đúng toa để sửa. Máy này chưa có tàu hoặc em làm tàu trên giấy
//             thì chụp tờ giấy
//   ve_nv     bản phác nhân vật chính, để dùng ở buổi 4
//   clip_tau  ba bước quay clip và lời kể theo từng toa (khung chung: khoi_clip.js)
import { BON_HOI, CHUNG_B3, DOAN_TAU, KIEM_DINH, VE_NHA_B3 } from '../noi_dung_b3.js';
import { CHANG } from '../noi_dung_b2.js';
import { coAnh } from '../db.js';
import { h, icon, nut } from '../ui.js';
import { cuaEm } from '../dich.js';
import { khoaKhoi } from '../tien_do.js';
import { suKienNop } from '../nop_ket_qua.js';
import { theoDoiBuoi } from '../mo_buoi.js';
import { KHOA_GIAY, cauToa, coAnhAI, dangChoThay, docTau, docTT, hinhNguoi, moiThayXem, nvChinh, trangThaiDuyet, viecThay, xetAnhAI } from '../buoi3.js';
import { oAnh } from './o_anh.js';
import { khoiClip } from './khoi_clip.js';
import { duongHd, hinhB3 } from './b3/khung_b3.js';
import { dauTau, hinhMotNguoi, taoSan, toaCuaEm } from './b3/tau.js';
import { moTau } from './b3/mo_tau.js';

const TINH_TRANG = { duyet: VE_NHA_B3.da_duyet, cho: VE_NHA_B3.cho_duyet };
const oTrong = (chu) => [icon('camera', { co: 40 }), h('span', { text: chu })];

// ctx: xem screens/hoat_dong.js.
export function khoiBuoi3(ctx) {
  const { buoi, hd, nghe, don } = ctx;

  // Cạnh ảnh em vừa chụp: nhắc nhìn lại trước khi gửi.
  const nhacXemAnh = (khoa) => {
    const el = h('p', { class: 'b3-xem-anh', text: CHUNG_B3.xem_anh });
    const ve = () => { el.hidden = !coAnh(khoa); };
    ve();
    nghe.add(ve);
    return el;
  };

  // Việc cần làm với đoàn tàu: theo lời của thầy, chưa có lời nào thì em xem lại từng toa.
  const viecVoiTau = (tau, tt) => {
    if (tt !== 'sua') {
      return [h('p', { class: 'b3-tt-nha' }, hinhB3(tt === 'duyet' ? 'den_xanh' : 'den_vang'), h('span', { text: TINH_TRANG[tt] || VE_NHA_B3.xem_lai })),
        h('div', { class: 'hang-nut' }, nut(tt === 'duyet' ? VE_NHA_B3.xem_tau : VE_NHA_B3.mo_tau, { bieu_tuong: 'train', lop: 'nut-to', on: () => moTau() }))];
    }
    const { viec, toa } = viecThay();
    const so = tau.toa.findIndex((t) => t.id === toa) + 1;
    return [h('div', { class: 'b3-viec-nha' }, hinhB3('ghim_do'), h('div', {}, h('h3', { text: VE_NHA_B3.viec_thay }), h('p', {}, so ? h('b', { text: DOAN_TAU.toa(so) }) : null, ' ', cuaEm(viec)))),
      h('div', { class: 'hang-nut' }, nut(so ? KIEM_DINH.toi_sua : KIEM_DINH.toi_sua_chung, { bieu_tuong: 'pencil', kieu: 'chinh', lop: 'nut-to', on: () => moTau(so ? toa : null) }),
        nut(KIEM_DINH.gui_lai, { bieu_tuong: 'repeat', lop: 'nut-to', on: () => { moiThayXem(); ctx.doi(); } }))];
  };
  const viecVoiAnh = () => {
    const { gui } = docTT('boi-canh');
    if (xetAnhAI() === 'anh') return h('div', { class: 'b3-anh-nha' }, hinhB3('bao_1'), h('p', { text: VE_NHA_B3.anh_toi }), h('a', { class: 'nut nut-phu nut-to', href: duongHd('boi-canh') }, icon('photo'), h('span', { text: VE_NHA_B3.xem_anh })));
    return gui && !coAnhAI() ? h('p', { class: 'nhac' }, icon('photo', { co: 22 }), h('span', { text: VE_NHA_B3.cho_anh })) : null;
  };

  const khoiTau = () => {
    const giay = oAnh(ctx, { khoa: KHOA_GIAY, ten: 'ảnh tờ giấy vẽ tàu', cat: false, lop: 'phieu', nhan_chup: DOAN_TAU.chup_giay, nhan_chon: 'Chọn ảnh có sẵn', trong: oTrong(VE_NHA_B3.chua_giay) });
    const to_giay = h('div', { class: 'b3-to-giay' }, giay.vung, h('div', { class: 'khoi-duoi' }, nhacXemAnh(KHOA_GIAY), giay.cac_nut));
    const el = h('section', { class: 'the khoi-tau rong' });
    let da_ve = '';
    let dang_hoi = false;
    const ve = () => {
      if (!dang_hoi && dangChoThay()) { // đang chờ lời của thầy hoặc ảnh bối cảnh: hỏi máy chủ tới khi rời trang
        dang_hoi = true;
        don.add(theoDoiBuoi());
      }
      const tau = docTau();
      const tt = trangThaiDuyet();
      const tren_giay = !tau || coAnh(KHOA_GIAY);
      const dau = JSON.stringify([tau, tt, viecThay(), docTT('boi-canh'), coAnhAI(), tren_giay]);
      if (dau === da_ve) return;
      da_ve = dau;
      if (!tau) {
        el.replaceChildren(h('p', { class: 'nhac' }, icon('alert_triangle', { co: 22 }), h('span', { text: VE_NHA_B3.chua_tau })), to_giay);
        return;
      }
      const san = taoSan('nha');
      san.dat(dauTau(), tau.toa.map((t) => toaCuaEm(ctx, tau, t)));
      el.replaceChildren(...[san.el, ...viecVoiTau(tau, tt), viecVoiAnh(), tren_giay ? to_giay : null].filter(Boolean));
    };
    ve();
    nghe.add(ve);
    // Lời của thầy, ảnh bối cảnh về tới máy lúc trang đang mở.
    ['duyet', 'anh_ai'].forEach((ten) => { suKienNop.addEventListener(ten, ctx.doi); don.add(() => suKienNop.removeEventListener(ten, ctx.doi)); });
    return el;
  };

  const khoiVeNv = (k) => {
    const tau = docTau();
    const nv = tau ? hinhNguoi(nvChinh(), tau, tau.toa.find((t) => t.ai_y)?.ai_y) : null;
    const khoa = khoaKhoi(buoi.so, hd, k);
    const o = oAnh(ctx, { khoa, ten: 'tranh nhân vật chính', cat: false, ve_ngay: true, ten_ve: 'Nhân vật chính', lop: 'phieu doc', nhan_chup: 'Chụp ảnh tranh', nhan_chon: 'Chọn ảnh có sẵn', trong: oTrong('Chưa có ảnh tranh') });
    return h('section', { class: 'the khoi-ve-nv rong' }, o.vung, h('div', { class: 'b3-ve-nv' },
      nv?.ten ? h('div', { class: 'b3-nv-chinh' }, nv.khoa || nv.hinh ? hinhMotNguoi(ctx, nv, '') : null, h('p', {}, h('small', { text: 'Nhân vật chính' }), h('b', {}, cuaEm(nv.ten)))) : null,
      h('p', { class: 'nhac', text: VE_NHA_B3.ve_nv }), nhacXemAnh(khoa), h('div', { class: 'khoi-duoi' }, o.cac_nut)));
  };

  // Mỗi toa một dòng để em nhìn mà kể; máy chưa có tàu thì là bốn câu hỏi của một toa.
  const khoiKeTau = (k) => {
    const tau = docTau();
    const loi = tau ? tau.toa.map((t, i) => h('li', {}, h('b', { text: `Toa ${i + 1}: ${CHANG[t.chang].ten}` }), h('span', {}, cuaEm(cauToa(t, tau) || '…'))))
      : BON_HOI.map((x) => h('li', {}, h('b', { text: x.ten })));
    return khoiClip(ctx, k, loi, [h('ol', { class: 'b3-cach-quay' }, VE_NHA_B3.quay.map((x) => h('li', {}, hinhB3(x.hinh), h('p', { text: x.ten })))), tau ? h('p', { class: 'nhac', text: VE_NHA_B3.quay_man }) : null]);
  };

  return { tau: khoiTau, ve_nv: khoiVeNv, clip_tau: khoiKeTau };
}
