// Hoạt động 6 (slide trang 18): em vẽ bốn khung trên giấy, chụp cả tờ một lần (máy chia thành bốn) hoặc từng khung, hoặc
// vẽ ngay trên máy. Dưới mỗi khung là câu của chặng đó trong bản chốt. Mở từ bài về nhà (#/b2/khung/ve-nha) thì xong quay về đó.
// Cũng là bước 3 của phim ở nhà (chuyen: NHA): em vẽ đủ bốn khung mới xong, vì không có phần thầy nhờ AI làm phim thử từ một khung.
import { KHUNG, CHANG, CHUNG, VE_NHA, VIET, PHIM_NHA } from '../../noi_dung_b2.js';
import { datAnh, coAnh } from '../../db.js';
import { h, icon, nut, xacNhan } from '../../ui.js';
import { cuaEm } from '../../dich.js';
import { catAnh } from '../../photo.js';
import { coWebcam } from '../../chup_webcam.js';
import { lapLanh, cuonToi } from '../../hieu_ung.js';
import { CHANG_4, LOP } from '../../buoi2.js';
import { oAnh, layNguon } from '../o_anh.js';
import { khungB2, loiNhac, hinhB2, khoAnh } from './khung_b2.js';
import { chipChang } from './viet.js';

const TO_GIAY = Math.SQRT2; // tờ giấy nằm ngang: rộng gấp 1,41 lần cao
const NET_CA_TO = 2400; // px: chụp cả tờ thì giữ ảnh nét hơn, mỗi khung còn khoảng 1200 px

// Bốn khung tranh nhỏ của em. khi_chon(i): có thì mỗi khung là một nút.
export function bonKhung(kho, { chuyen = LOP, chon = 0, khi_chon = null } = {}) {
  const ds = chuyen.KHOA_KHUNG.map((khoa, i) => {
    const p = CHANG[CHANG_4[i]];
    const img = h('img', { alt: `Khung ${i + 1}`, hidden: !coAnh(khoa), draggable: 'false' });
    if (coAnh(khoa)) kho.napAnhNho(img, khoa);
    return h(khi_chon ? 'button' : 'div', { ...(khi_chon ? { type: 'button', 'aria-pressed': String(chon === i + 1), on: { click: () => khi_chon(i + 1, ds) } } : {}),
      class: `n2-khung-nho${coAnh(khoa) ? '' : ' trong'}`, style: { '--mau': p.nen, '--nhat': p.nhat } }, h('i', { class: 'n2-so', text: String(i + 1) }), img, h('span', { text: p.ten }));
  });
  return h('div', { class: 'n2-bon-khung' }, ds);
}

// den: mở thẳng khung thứ mấy (1 đến 4), 0 là xem cả bốn khung.
export function manKhungTranh({ chuyen = LOP, khung = khungB2, den = 0 } = {}) {
  const { KHOA_KHUNG, KHOA_ANH_NHAP, cauCua, soKhung, docTT, luuTT, o_nha } = chuyen;
  const can = o_nha ? 4 : 1; // số khung cần có để xong
  const tu_ve_nha = location.hash.endsWith('/ve-nha');
  const k = khung('khung', tu_ve_nha ? { noi_ve: '#/b/2/ve_nha', ten_ve: VE_NHA.lam_tiep, hinh_ve: 'arrow_left', ten_lui: 'Quay lại bài về nhà' } : {});
  const kho = khoAnh(k);
  const cac_o = [];
  luuTT('khung', { mo: true, ...(o_nha && { can_sua: null }) }); // can_sua: xem viecSau ở khung_nha.js

  const nut_xong = nut(KHUNG.xong, { bieu_tuong: 'check', kieu: 'chinh', lop: 'nut-to', on: () => { luuTT('khung', { xong: true }); ve(); } });
  const nhac = loiNhac('pai_chi', KHUNG.nhac);
  let truoc = soKhung();
  const doi = () => {
    const n = soKhung();
    nut_xong.disabled = n < can;
    nut_xong.classList.toggle('moi-bam', n === 4);
    if (n !== truoc) nhac.hien(n === 4 ? 'pai_nhay' : 'mai_chi', n === 4 ? KHUNG.du : KHUNG.con(4 - n), n === 4 ? 'dung' : '');
    if (n === 4 && truoc < 4) cuonToi(nut_xong);
    if (n > truoc) lapLanh(nhac.el, 8);
    truoc = n;
    k.thanh.ve();
  };
  const ctx = { ...kho, doi };

  let dang_lam = false; // chạm đúp: chỉ mở một lần chụp
  const chupCaTo = async (chup) => {
    if (dang_lam) return;
    dang_lam = true;
    try {
      const nguon = await layNguon({ chup, webcam: true, canh: NET_CA_TO, ve_ngay: true });
      const bon = nguon && await catAnh(nguon, null, { ti_le: TO_GIAY, chia_4: true });
      if (!bon) return;
      if (KHOA_KHUNG.some(coAnh) && !await xacNhan({ tieu_de: 'Thay tranh đang có?', loi: 'Ảnh vừa chụp sẽ thay tranh ở cả 4 khung.', dong_y: 'Thay', thoi: 'Giữ tranh cũ' })) return;
      for (const [i, x] of bon.entries()) if (!await datAnh(KHOA_KHUNG[i], { ...x, loai: 'anh' })) break; // máy đầy: các khung đã ghi vẫn hiện ra
      cac_o.forEach((o) => o.capNhat());
    } finally {
      dang_lam = false;
    }
  };

  const man = () => {
    cac_o.length = 0;
    const nutMo = (chu, khoi) => nut(chu, { bieu_tuong: 'photo', kieu: 'phu', on: () => { khoi.hidden = !khoi.hidden; if (!khoi.hidden) cuonToi(khoi); } });
    const mau = h('div', { class: 'n2-giay-mau', hidden: true }, hinhB2('giay_mau', '', 'Tranh mẫu 4 khung của Pai và Mai'), h('p', { class: 'n2-nguon', text: CHUNG.tranh_ai }));
    const img_nhap = o_nha && coAnh(KHOA_ANH_NHAP) ? h('img', { alt: VIET.da_chup, draggable: 'false' }) : null;
    if (img_nhap) kho.napAnhNho(img_nhap, KHOA_ANH_NHAP);
    const nhap = img_nhap && h('div', { class: 'n2-giay-mau', hidden: true }, img_nhap);
    const o = CHANG_4.map((p, i) => {
      const c = CHANG[p];
      const x = oAnh(ctx, { khoa: KHOA_KHUNG[i], ten: `tranh khung ${c.ten}`, ve_ngay: true, ten_ve: `Khung ${i + 1}: ${c.ten}`, webcam: true, nhan_chup: KHUNG.chup_khung,
        nhan_chon: coWebcam() ? KHUNG.chon_anh : '', trong: [h('b', { class: 'n2-so-to', text: String(i + 1) }), h('span', { text: c.hoi }), h('span', { class: 'n2-cham-ve' }, icon('brush', { co: 20 }), KHUNG.cham_ve)] });
      cac_o.push(x);
      return h('section', { class: 'the n2-khung', style: { '--mau': c.nen, '--nhat': c.nhat } }, chipChang(p, i), h('p', { class: `n2-khung-cau${cauCua(p) ? '' : ' trong'}` }, cauCua(p) ? cuaEm(cauCua(p)) : KHUNG.chua_co_cau), x.vung, h('div', { class: 'khoi-duoi' }, x.cac_nut));
    });
    doi();
    return [h('section', { class: 'the n2-ca-to' }, h('div', { class: 'n2-to-giay', 'aria-hidden': 'true' }, CHANG_4.map((p, i) => h('i', { style: { '--mau': CHANG[p].nen }, text: String(i + 1) }))),
      h('div', {}, h('h2', { text: KHUNG.loi }), h('p', { class: 'nhac' }, icon('camera', { co: 22 }), h('span', {}, KHUNG.ghi, ' ', KHUNG.chup_ghi)),
        h('div', { class: 'hang-nut' }, nut(KHUNG.chup_ca, { bieu_tuong: 'camera', kieu: 'chinh', lop: 'nut-to', on: () => chupCaTo(true) }), nut(KHUNG.chon_anh, { bieu_tuong: 'photo', kieu: 'phu', on: () => chupCaTo(false) }), nutMo(KHUNG.mau, mau), nhap && nutMo(PHIM_NHA.xem_nhap, nhap))), nhap, mau),
    o_nha ? loiNhac('mai_ngo', PHIM_NHA.goi_ve).el : null, h('div', { class: 'n2-luoi-khung' }, o), h('div', { class: 'n2-duoi' }, nhac.el, nut_xong)];
  };

  let can_sua = den;
  const ve = () => {
    if (can_sua || soKhung() < can || !docTT('khung').xong) {
      k.ve(man());
      const o = k.than.querySelectorAll('.n2-khung')[can_sua - 1];
      can_sua = 0;
      o?.classList.add('can-sua');
      if (o) requestAnimationFrame(() => cuonToi(o)); // chờ màn hiện ra rồi mới cuộn tới được
    } else k.xong({ tieu_de: KHUNG.co_khung(soKhung()), cac_mon: soKhung() === 4 ? k.hd.mon : [], noi_dung: bonKhung(kho, { chuyen }), cau_noi: tu_ve_nha ? VE_NHA.xong_tranh : k.hd.noi, xem_lai: () => { luuTT('khung', { xong: false }); ve(); } });
  };
  ve();
  return k;
}
