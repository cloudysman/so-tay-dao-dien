// Hai bé dùng chung một máy (cac_be.js): dòng "Tàu của Bé Na" trên thẻ mời vào hoạt động buổi 3, và hộp chọn bé. Mỗi bé có sổ tay, đoàn tàu và
// phần nộp bài riêng; bé mới muốn nộp bài thì người lớn bấm Vào lớp cho bé ấy.
import { lay, ghiHet, ghiKhoKhac } from '../db.js';
import { h, icon, nut, cho, moLopPhu, thongBao } from '../ui.js';
import { cuaEm } from '../dich.js';
import { NHIEU_BE, cacBe, chuyenSang, maBe, maMoi } from '../cac_be.js';
import { KHOA_BUOI_THAY, caiDatNop, guiNeuDoi, thayDaNhan } from '../nop_ket_qua.js';
import { buoiMo } from '../mo_buoi.js';
import { oAvatar } from './chao.js';

const CHO_GUI = 2500; // ms: chờ gửi nốt bài của bé đang dùng rồi mới đổi
let dang_doi = false;

// Mở app cho bé ma, ở địa chỉ noi.
async function sangBe(ma, noi) {
  if (dang_doi) return;
  dang_doi = true;
  await ghiHet();
  const con = () => !!caiDatNop() && !!lay('ho_so') && !thayDaNhan();
  if (con()) await Promise.race([guiNeuDoi(), cho(CHO_GUI)]);
  const { biet_danh = '', avatar = '' } = lay('ho_so') || {};
  if (!chuyenSang(ma, { ten: biet_danh, avatar, cho: con() })) {
    dang_doi = false;
    thongBao('Máy này chưa cho lưu thêm bạn. Em báo thầy nhé.', { ms: 4000 });
    return;
  }
  window.history.replaceState(null, '', noi);
  window.location.reload();
}

// Bé mới mở đúng những buổi máy này đang mở. Máy đang ở trong lớp thì bé tới màn Vào lớp trước.
async function themBe(noi) {
  const ma = maMoi();
  await ghiKhoKhac(ma, { [KHOA_BUOI_THAY]: [...buoiMo()] });
  const lop = caiDatNop()?.ma;
  sangBe(ma, lop ? `#/vao-lop/${lop}` : noi);
}

// noi: nơi app mở ra sau khi đổi.
export function moChonBe(noi = window.location.hash || '#/') {
  const lp = moLopPhu('hop-xac-nhan', { nhan: 'Bạn nào làm bài bây giờ?' });
  const ds = cacBe(lay('ho_so'));
  const the = (x) => h('button', { type: 'button', class: 'chon-avatar', 'aria-pressed': String(x.ma === maBe), on: { click: () => (x.ma === maBe ? lp.dong() : sangBe(x.ma, noi)) } },
    oAvatar(x.avatar, 72), h('span', { class: 'chon-avatar-ten' }, x.ten ? cuaEm(x.ten) : 'Bạn mới'), x.ma === maBe ? h('small', { text: 'Đang mở' }) : x.cho ? h('small', { text: 'Còn bài chờ gửi thầy' }) : null);
  const them = ds.length < NHIEU_BE ? h('button', { type: 'button', class: 'chon-avatar them', on: { click: () => themBe(noi) } }, h('span', { class: 'them-be' }, icon('plus', { co: 38 })), h('span', { class: 'chon-avatar-ten', text: 'Thêm một bạn' })) : null;
  lp.el.append(h('div', { class: 'hop hop-rong' }, h('h2', { class: 'hop-tieu-de', text: 'Bạn nào làm bài bây giờ?' }), h('p', { class: 'hop-loi', text: 'Mỗi bạn có sổ tay và đoàn tàu riêng.' }),
    h('div', { class: 'luoi-be' }, ds.map(the), them), h('div', { class: 'hop-nut' }, nut('Đóng', { on: lp.dong }))));
  lp.el.addEventListener('click', (e) => { if (e.target === lp.el) lp.dong(); });
}

export const nutDoiBan = () => nut('Đổi bạn', { bieu_tuong: 'users', lop: 'nut-doi-ban', on: () => moChonBe('#/') });

// Trên thẻ mời vào hoạt động: tàu này của ai, đổi sang tàu của bạn khác.
export function tauCuaAi() {
  const { biet_danh, avatar } = lay('ho_so');
  return h('div', { class: 'bd-be' }, oAvatar(avatar, 42), h('b', { text: `Tàu của ${biet_danh}` }), nut('Đổi tàu', { bieu_tuong: 'users', on: () => moChonBe('#/b/3') }));
}
