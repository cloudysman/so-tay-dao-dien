// Bảng sửa một toa: năm thẻ Ở đâu?, Khi nào?, Có ai?, Làm gì?, Tranh. Chạm một thẻ là trả lời xong. Gõ chữ là cách thứ hai, dành cho nơi
// khác, lúc khác, người khác và câu Làm gì?.
import { DOAN_TAU, BON_HOI, NOI, LUC, NGUOI, VIEC } from '../../noi_dung_b3.js';
import { NHAN_VAT } from '../../noi_dung_b2.js';
import { coAnh } from '../../db.js';
import { h, nut } from '../../ui.js';
import { cuaEm, dich } from '../../dich.js';
import { denToa, dsNguoi, hinhNguoi, khoaToa, tenAi, tenLuc, tenNoi } from '../../buoi3.js';
import { oAnh } from '../o_anh.js';
import { nhomChon, hinhB3, oViet } from './khung_b3.js';
import { cuaSo } from './tau.js';

const traLoi = (tau, t) => ({ o: tenNoi(t), khi: tenLuc(t), ai: dsNguoi(t, tau), lam: t.lam });
const khac = (id) => ({ id: 'khac', ten: DOAN_TAU.khac[id] });

// Hàng thẻ câu hỏi: biển, tên câu, câu trả lời đang có. ghim: câu hỏi người xem thấy chưa rõ.
export function hangHoi({ tau, t, hoi, ghim, khiHoi }) {
  const [den, tl] = [denToa(t), traLoi(tau, t)];
  const o = (id, hinh, ten, chu, sang) => h('button', { type: 'button', class: `b3-the-hoi${sang ? ' sang' : ''}${chu ? '' : ' mot-dong'}${ghim === id ? ' co-ghim' : ''}`, 'aria-pressed': String(hoi === id), dataset: { id }, on: { click: () => khiHoi(id) } },
    hinhB3(hinh), h('b', { text: ten }), h('span', { class: 'b3-tl' }, chu ? cuaEm(chu) : ''), ghim === id ? hinhB3('ghim_do', 'b3-ghim') : null);
  return h('div', { class: 'b3-hang-the-hoi', role: 'group' }, BON_HOI.map((x) => o(x.id, x.hinh, x.ten, tl[x.id], den[x.id])),
    o('tranh', 'kd_phac', DOAN_TAU.tranh, '', coAnh(khoaToa(t.id)) || !!t.tranh));
}

// Phần trả lời của câu đang mở.
//   khiSua(moi): em chạm thẻ, coi như trả lời xong; khiGo(moi): em đang gõ, chưa đổi màn; khiNv(nv): đổi nhân vật chính; khiTiep(): bấm
//   "Xong, đi tiếp"; khiTranh(): tranh của toa vừa đổi.
export function phanTraLoi({ kho, tau, t, hoi, khiSua, khiGo, khiNv, khiTiep, khiTranh }) {
  const tiep = nut(DOAN_TAU.chon_xong, { bieu_tuong: 'check', on: khiTiep });
  const oKhac = (id, khoa) => oViet({ nhan: DOAN_TAU.khac[id], goi_y: DOAN_TAU.khac_go[id], ngan: true, dai: 40, gia_tri: t[khoa], khi_go: (chu) => khiGo({ [khoa]: chu }) });
  // Nơi và lúc: chọn một thẻ; "Nơi khác", "Lúc khác" thì gõ tên.
  const motThe = (id, ds, dau, khoa_y) => {
    const o = h('div', { class: 'b3-o-khac', hidden: t[id] !== 'khac' }, oKhac(id, khoa_y), tiep);
    const nhom = nhomChon({ nhan: DOAN_TAU.hoi[id], ds: [...ds.map((x) => ({ ...x, hinh: `${dau}_${x.id}` })), khac(id)], chon: t[id], lop: `b3-luoi ${id}`, khi_doi: (ma) => {
      if (ma !== 'khac') { khiSua({ [id]: ma, [khoa_y]: '' }); return; }
      khiGo({ [id]: 'khac' });
      o.hidden = false;
      o.querySelector('input').focus();
    } });
    return [nhom.el, o];
  };

  // Em chưa có nhân vật từ buổi 2: chọn một con vật rồi đặt tên.
  const chonNv = () => h('div', { class: 'b3-chon-nv' }, h('p', { class: 'n2-cau-hoi', text: DOAN_TAU.chon_nv }),
    nhomChon({ nhan: DOAN_TAU.chon_nv, ds: NHAN_VAT.map((x) => ({ id: x.id, ten: x.ten, hinh: `b2n/nv_${x.id}` })), lop: 'b3-luoi nv', khi_doi: (id) => khiNv({ ten: dich(NHAN_VAT.find((x) => x.id === id).ten), hinh: `b2n/nv_${id}` }) }).el);

  const coAi = () => {
    const ds = [{ id: 'nv', ten: 'Nhân vật của em' }, ...NGUOI, khac('ai')].map((x) => {
      if (x.id === 'khac') return x;
      const nguoi = hinhNguoi(x.id, tau);
      return { id: x.id, ten: nguoi.ten, hinh: nguoi.khoa ? 'n_em_be' : nguoi.hinh || undefined, khoa: nguoi.khoa };
    });
    const o = h('div', { class: 'b3-o-khac', hidden: !t.ai.includes('khac') }, oKhac('ai', 'ai_y'));
    const nhom = nhomChon({ nhan: DOAN_TAU.hoi.ai, ds, chon: t.ai, nhieu: true, lop: 'b3-luoi ai', khi_doi: (ai) => {
      khiGo({ ai });
      const mo = ai.includes('khac');
      if (mo && o.hidden) { o.hidden = false; o.querySelector('input').focus(); } else o.hidden = !mo;
    } });
    ds.forEach((x) => { if (x.khoa) kho.napAnhNho(nhom.el.querySelector(`[data-id="${x.id}"] img`), x.khoa); }); // nhân vật em vẽ ở bài về nhà buổi 1
    const dat_ten = tau.nv.ten && tau.nguon === 'moi' ? h('div', { class: 'b3-o-khac' }, h('span', { text: DOAN_TAU.ten_nv }), oViet({ nhan: DOAN_TAU.ten_nv, goi_y: DOAN_TAU.ten_nv, ngan: true, dai: 24, gia_tri: tau.nv.ten, khi_go: (ten) => khiNv({ ...tau.nv, ten: ten.trim() || tau.nv.ten }, true) })) : null;
    return [tau.nv.ten ? null : chonNv(), nhom.el, o, dat_ten, h('div', { class: 'hang-nut b3-giua' }, tiep)];
  };

  // Làm gì?: câu có sẵn từ buổi 2 thì giữ, em sửa được. Còn trống, hoặc câu do thẻ viết, thì có hàng thẻ việc để chạm.
  const lamGi = () => {
    const ten = tenAi(t, tau)[0] || tau.nv.ten || dich('Nhân vật');
    const cauViec = (x) => `${ten} ${dich(x.ten)}.`;
    const dang = VIEC.find((x) => t.lam === cauViec(x))?.id;
    const o = oViet({ nhan: DOAN_TAU.hoi.lam, goi_y: DOAN_TAU.lam_goi, dai: 160, gia_tri: t.lam, khi_go: (chu) => { khiGo({ lam: chu }); the.hidden = !!chu.trim(); } });
    const the = h('div', { class: 'b3-the-viec', hidden: !!t.lam && !dang }, h('p', { class: 'n2-cau-hoi', text: DOAN_TAU.the_viec }),
      nhomChon({ nhan: DOAN_TAU.the_viec, ds: VIEC.map((x) => ({ ...x, hinh: `v_${x.id}` })), chon: dang, lop: 'b3-luoi viec', khi_doi: (id) => khiSua({ lam: cauViec(VIEC.find((x) => x.id === id)) }) }).el);
    return [h('div', { class: 'b3-o-lam' }, o, tiep), the];
  };

  const tranhToa = () => {
    const xem = h('div', { class: 'b3-xem-tranh' }, cuaSo(kho, tau, t));
    const doi = () => {
      xem.replaceChildren(cuaSo(kho, tau, t));
      khiTranh();
    };
    const o = oAnh({ ...kho, doi }, { khoa: khoaToa(t.id), ten: 'tranh của toa', trong: [], ve_ngay: true, ten_ve: DOAN_TAU.toa(tau.toa.indexOf(t) + 1), nhan_chup: DOAN_TAU.chup, webcam: true });
    o.cac_nut[0].classList.replace('nut-chinh', 'nut-phu'); // nút cam của màn này là việc tiếp theo ở chân màn
    return [h('div', { class: 'b3-hang-tranh' }, xem, h('div', { class: 'khoi-duoi' }, o.cac_nut), h('p', { class: 'n2-cau-hoi', text: DOAN_TAU.giu_tranh }))];
  };

  const phan = { o: () => motThe('o', NOI, 'o', 'o_y'), khi: () => motThe('khi', LUC, 'l', 'khi_y'), ai: coAi, lam: lamGi, tranh: tranhToa }[hoi]();
  return h('div', { class: `b3-tra-loi ${hoi}` }, h('h3', { text: DOAN_TAU.hoi[hoi] }), phan);
}
