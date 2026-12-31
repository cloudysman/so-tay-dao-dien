// Hoạt động 4 (slide trang 14, 15): em viết bốn dòng, mỗi chặng một dòng, dòng đầu lấy từ hạt giống. Bấm "Em viết xong bản
// nháp" thì bản nháp khoá lại, không bị ghi đè nữa; các lần sửa sau nằm ở bản chốt (hoạt động Trợ lý AI).
// Cũng là bước 2 của phim ở nhà (chuyen: NHA): ở nhà không có bản chốt, bốn dòng không khoá, em sửa lúc nào cũng được.
import { VIET, CHANG, MAU_PAI, HOI_BI, PHIM_NHA } from '../../noi_dung_b2.js';
import { lay, dat, datNgay } from '../../db.js';
import { h, icon, nut, laMayTinh } from '../../ui.js';
import { dich, cuaEm } from '../../dich.js';
import { keu } from '../../am_thanh.js';
import { cuonToi, lapLanh } from '../../hieu_ung.js';
import { CHANG_4, LOP, thuongDau } from '../../buoi2.js';
import { khungB2, loiNhac, nhomChon, oViet, hinhB2, khoAnh, chupGiay } from './khung_b2.js';

export const chipChang = (p, i) => h('span', { class: 'n2-chip-chang', style: { '--mau': CHANG[p].nen } }, h('b', { text: String(i + 1) }), h('span', { text: CHANG[p].ten }));
export const thayTen = (cau, ten) => dich(cau).replaceAll('{ten}', ten || dich('nhân vật'));

// Bốn dòng của em, mỗi dòng một chặng. sua(p): có thì mỗi dòng có nút Sửa.
export const bonDong = (cau, sua = null) => h('ol', { class: 'n2-bon-dong' }, CHANG_4.map((p, i) => h('li', { style: { '--mau': CHANG[p].nen, '--nhat': CHANG[p].nhat } },
  chipChang(p, i), h('p', { class: cau(p) ? '' : 'trong' }, cau(p) ? cuaEm(cau(p)) : CHANG[p].hoi), sua ? nut(VIET.sua, { bieu_tuong: 'pencil', kieu: 'phu', nhan: `Sửa chặng ${CHANG[p].ten}`, on: () => sua(p) }) : null)));

// den: mở thẳng dòng thứ mấy (1 đến 4), 0 là chỗ em đang làm dở.
export function manViet({ chuyen = LOP, khung = khungB2, den = 0 } = {}) {
  const k = khung('viet');
  const kho = khoAnh(k);
  const { docTT, docHat, cauHat, cauNhap, khoaNhap, KHOA_ANH_NHAP, vietTrenGiay, o_nha } = chuyen;
  const luu = (moi, gui) => chuyen.luuTT('viet', moi, { gui });
  const da_khoa = () => !o_nha && chuyen.daNopNhap();
  const { ten } = docHat();
  // Dòng đầu lấy từ hạt giống. Ở nhà em đổi hạt giống được, dòng đầu em chưa sửa (còn giống dong_hat) thì đổi theo.
  const hat = cauHat();
  if (!da_khoa() && hat && (!cauNhap('p1') || (o_nha && cauNhap('p1') === docTT('viet').dong_hat))) {
    datNgay(khoaNhap('p1'), hat);
    if (o_nha) luu({ dong_hat: hat });
  }
  if (den || !docTT('viet').buoc) luu({ buoc: CHANG_4[den - 1] || 'p1' });

  // Đường lên núi: bốn lá cờ, chặng nào có câu thì cờ sáng.
  const duongCo = (dang) => h('div', { class: 'n2-duong-co', role: 'group', 'aria-label': 'Bốn chặng' }, CHANG_4.map((p, i) => h('button', {
    type: 'button', class: `n2-co${cauNhap(p) ? ' co' : ''}${p === dang ? ' dang' : ''}`, 'aria-label': `Chặng ${i + 1}: ${CHANG[p].ten}`, on: { click: () => { luu({ buoc: p }); ve(); } },
  }, hinhB2(`co_${i + 1}`), h('span', { text: CHANG[p].ten }))));

  const manChang = (p, i) => {
    const c = CHANG[p];
    const co_het = () => CHANG_4.every(cauNhap);
    const tiep = nut(i === 3 || co_het() ? VIET.xem_lai : VIET.tiep, { bieu_tuong: 'chevron_right', kieu: 'chinh', lop: 'nut-to', on: () => {
      keu('dung');
      if (o_nha && co_het() && chuyen.tramXong('viet')) { // sửa xong một dòng của bài đã xong: về ngay bốn dòng
        nop();
        return;
      }
      luu({ buoc: i === 3 || co_het() ? 'bon' : CHANG_4[i + 1] }, true);
      ve();
    } });
    const o = oViet({ nhan: `Chặng ${c.ten}`, goi_y: VIET.o[p], dai: 200, gia_tri: lay(khoaNhap(p), ''), khi_go: (chu) => {
      dat(khoaNhap(p), chu);
      xet();
    } });
    const xet = () => {
      tiep.disabled = !cauNhap(p);
      tiep.classList.toggle('moi-bam', !!cauNhap(p));
    };
    xet();
    const mau = h('p', { class: 'n2-mau', hidden: true }, hinhB2(`ve_${i + 1}`), h('span', { text: MAU_PAI[p] }));
    const bi = h('div', { class: 'n2-bi', hidden: true }, hinhB2('mai_ngo'), h('div', {}, h('b', { text: VIET.bi_dau }), h('ul', {}, HOI_BI[p].map((x) => h('li', {}, cuaEm(thayTen(x, ten)))))));
    const mo = (el, nut_mo) => { el.hidden = !el.hidden; nut_mo.setAttribute('aria-expanded', String(!el.hidden)); if (!el.hidden) cuonToi(el); };
    const nut_mau = nut(VIET.xem_mau, { bieu_tuong: 'movie', kieu: 'phu', on: () => mo(mau, nut_mau) });
    const nut_bi = nut(VIET.bi, { bieu_tuong: 'bulb', kieu: 'phu', on: () => mo(bi, nut_bi) });
    return [duongCo(p),
      h('section', { class: 'the n2-viet', style: { '--mau': c.nen, '--nhat': c.nhat } },
        h('div', { class: 'n2-viet-dau' }, chipChang(p, i), h('h2', { text: c.hoi })),
        h('p', { class: 'n2-viet-loi', text: (o_nha && PHIM_NHA.loi_viet[p]) || VIET.loi[p] }), o,
        h('p', { class: 'nhac' }, icon(laMayTinh() ? 'pencil' : 'microphone', { co: 20 }), h('span', {}, VIET.ngan, laMayTinh() ? null : [' ', VIET.noi])),
        h('div', { class: 'n2-viet-giup' }, nut_bi, nut_mau), bi, mau),
      h('div', { class: 'n2-duoi' }, i > 0 ? nut('Chặng trước', { bieu_tuong: 'arrow_left', kieu: 'phu', on: () => { luu({ buoc: CHANG_4[i - 1] }); ve(); } }) : phanChup(tiep), tiep)];
  };

  // Em viết trên giấy: chụp tờ nháp, không cần gõ lại. Có ảnh rồi thì nộp là việc chính, đi tiếp từng chặng là việc phụ.
  const phanChup = (tiep) => {
    const nut_nop = nut(k.hd.xong || VIET.nop, { bieu_tuong: 'check', kieu: 'chinh', on: nop });
    const o = chupGiay(kho, { khoa: KHOA_ANH_NHAP, ten: 'ảnh tờ nháp', chup: VIET.chup, chup_lai: VIET.chup_lai, khi_doi: (co) => {
      nut_nop.hidden = !co;
      tiep.classList.toggle('nut-chinh', !co);
      tiep.classList.toggle('nut-phu', co);
    } });
    return h('div', { class: 'n2-chup-nhap' }, o.vung, h('div', { class: 'hang-nut n2-viet-nut' }, o.cac_nut[0], nut_nop));
  };

  const nop = () => {
    if (o_nha && chuyen.doiHat()) chuyen.luuTT('khung', { xong: false, can_sua: 'ca' }); // chuyện đã đổi: bốn tranh cũng cần xem lại
    datNgay(khoaNhap('luc'), Date.now());
    datNgay(khoaNhap('tet'), docHat().ten_tet || undefined);
    luu({ buoc: 'nop', ...(o_nha && { hat: chuyen.dauHat() }) }, true);
    ve();
  };

  const manBon = () => {
    const nhac = o_nha && chuyen.doiHat() ? loiNhac('mai_noi', PHIM_NHA.doi_hat) : loiNhac('mai_lup', VIET.bon_nhac);
    const thu = nhomChon({ nhan: VIET.thu_tet, ds: [{ id: 'khac', ten: VIET.khac }, { id: 'van', ten: VIET.van }], chon: docTT('viet').thu, lop: 'n2-doi', khi_doi: (id, el) => {
      luu({ thu: id });
      nhac.hien(id === 'khac' ? 'pai_nhay' : 'mai_chi', id === 'khac' ? VIET.khac_loi : VIET.van_loi, 'dung');
      if (id === 'khac') lapLanh(el, 7);
      nut_nop.classList.add('moi-bam');
    } });
    const nut_nop = nut(k.hd.xong || VIET.nop, { bieu_tuong: 'check', kieu: 'chinh', lop: 'nut-to', on: nop });
    nut_nop.disabled = !CHANG_4.some(cauNhap);
    return [h('section', { class: 'the n2-bon' }, h('h2', { text: VIET.bon }), bonDong(cauNhap, suaDong)),
      h('section', { class: 'the n2-thu-tet' }, h('h3', {}, docHat().ten_tet ? cuaEm(dich(VIET.thu_tet).replace('Tết', () => thuongDau(dich(docHat().ten_tet)))) : VIET.thu_tet), thu.el),
      h('div', { class: 'n2-duoi' }, nhac.el, nut_nop)];
  };

  // Em nộp rồi: bốn dòng (hoặc ảnh tờ nháp). Ở lớp bản nháp khoá lại; ở nhà em đọc cho người nhà nghe rồi sửa tiếp được.
  const manXong = () => {
    const co_chu = CHANG_4.some(cauNhap) && !vietTrenGiay();
    const img = hinhB2('giay_mau', 'n2-anh-nop', VIET.da_chup);
    if (!co_chu) kho.napAnhNho(img, KHOA_ANH_NHAP);
    if (!o_nha) {
      k.xong({ tieu_de: VIET.xong, hinh: 'pai_nhay', noi_dung: h('section', { class: 'the n2-bon' }, co_chu ? bonDong(cauNhap) : img, h('p', { class: 'n2-khoa' }, icon('lock', { co: 22 }), h('span', { text: VIET.da_nop }))) });
      return;
    }
    const loi = chuyen.doiHat() ? PHIM_NHA.doi_hat : co_chu ? PHIM_NHA.doc_nghe : PHIM_NHA.nhap_giay;
    k.xong({ tieu_de: chuyen.doiHat() ? VIET.bon : PHIM_NHA.viet_xong, hinh: 'pai_nhay', noi_dung: h('section', { class: 'the n2-bon' }, h('p', { class: 'n2-doc-nghe', text: loi }), co_chu ? bonDong(cauNhap, suaDong) : img),
      xem_lai: co_chu ? null : () => suaDong('p1') });
  };

  const suaDong = (p) => {
    luu({ buoc: p });
    ve();
  };

  const ve = () => {
    const { buoc = 'p1' } = docTT('viet');
    if (da_khoa() || (o_nha && buoc === 'nop' && (vietTrenGiay() || !chuyen.doiHat()))) {
      manXong();
      return;
    }
    const i = CHANG_4.indexOf(buoc);
    k.ve(i < 0 ? manBon() : manChang(buoc, i));
  };
  ve();
  return k;
}
