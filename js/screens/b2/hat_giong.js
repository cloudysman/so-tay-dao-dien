// Hoạt động 3 (slide trang 10 đến 12): em chọn một hoạt động Tết, nhân vật và mong muốn; khó khăn chỉ nghĩ trong đầu.
// Mỗi điều nghĩ xong thì một chậu cây lớn thêm. Kết quả là câu đầu tiên của kịch bản. Cũng là bước 1 của phim ở nhà (chuyen: NHA).
import { HAT, TET, NHAN_VAT, PHIM_NHA } from '../../noi_dung_b2.js';
import { dat } from '../../db.js';
import { h, icon, nut } from '../../ui.js';
import { dich, cuaEm } from '../../dich.js';
import { keu } from '../../am_thanh.js';
import { keuCanh } from '../../tieng_canh.js';
import { cuonToi, lapLanh, itChuyenDong } from '../../hieu_ung.js';
import { LOP, nhanVatB1, thuongDau } from '../../buoi2.js';
import { khungB2, loiNhac, nhomChon, oViet, hinhB2, khoAnh } from './khung_b2.js';

const BUOC = ['tet', 'nv', 'muon', 'kho'];

export function manHatGiong({ chuyen = LOP, khung = khungB2 } = {}) {
  const k = khung('hat-giong');
  const kho = khoAnh(k);
  const { docTT, docHat, cauHat } = chuyen;
  const luu = (moi, gui) => chuyen.luuTT('hat-giong', moi, { gui });

  // Ba chậu cây: Nhân vật, Mong muốn, Khó khăn.
  const chau = h('div', { class: 'n2-chau' });
  const veChau = (vua = -1) => {
    const x = docHat();
    const co = [x.ten, x.muon, x.kho];
    chau.replaceChildren(...HAT.chau.map((ten, i) => h('div', { class: `n2-chau-o${co[i] ? ' co' : ''}${vua === i ? ' vua' : ''}` },
      hinhB2(co[i] ? `chau_${i + 2}` : 'chau_1'), h('p', {}, h('b', { text: ten }), h('span', {}, i < 2 ? cuaEm([x.ten, x.muon][i]) : x.kho ? HAT.kho_giu : '')))));
  };

  const thanhBuoc = (co, sau, chu = HAT.tiep) => {
    const i = BUOC.indexOf(docTT('hat-giong').buoc || 'tet');
    const b = nut(chu, { bieu_tuong: 'chevron_right', kieu: 'chinh', lop: 'nut-to', on: () => { sau(); } });
    b.disabled = !co;
    return { b, el: h('div', { class: 'hang-nut' }, i > 0 ? nut(HAT.quay_lai, { bieu_tuong: 'arrow_left', kieu: 'phu', on: () => sang(BUOC[i - 1]) }) : null, b) };
  };
  const sang = (buoc) => {
    luu({ buoc }, true);
    ve();
  };

  const MAN = {
    // Mười phong bao mở lần lượt, em chọn một hoạt động Tết hoặc ý riêng.
    tet() {
      const tt = docTT('hat-giong');
      const nhac = loiNhac('pai_chi', HAT.tet_hoi);
      const o = oViet({ nhan: HAT.tet_y, goi_y: HAT.tet_o, ngan: true, dai: 60, gia_tri: tt.tet_y || '', khi_go: (chu) => { luu({ tet_y: chu, tet: 'y' }); xet(); } });
      const o_rieng = h('div', { class: 'n2-o-y', hidden: tt.tet !== 'y' }, o);
      const tiep = thanhBuoc(!!docHat().ten_tet, () => sang('nv'));
      const xet = () => {
        const co = !!docHat().ten_tet;
        tiep.b.disabled = !co;
        tiep.b.classList.toggle('moi-bam', co);
      };
      const lan_dau = !tt.da_mo && !itChuyenDong();
      const the = [...TET.map((x) => ({ ...x, hinh: `tet_${x.id}` })), { id: 'y', ten: HAT.tet_y, hinh: 'dd_y' }].map((x, i) => {
        const el = h('button', { type: 'button', class: `n2-bao${lan_dau ? ' mo-dan' : ''}`, 'aria-pressed': String(tt.tet === x.id), style: { '--tre': `${0.25 + i * 0.16}s` }, on: { click: () => {
          luu({ tet: x.id }, true);
          the.forEach((y) => y.setAttribute('aria-pressed', String(y === el)));
          o_rieng.hidden = x.id !== 'y';
          if (x.id === 'y') o.focus();
          else {
            nhac.hien('pai_nhay', [HAT.tet_chon(x.ten), x.la_gi], 'dung');
            cuonToi(tiep.b);
          }
          lapLanh(el, 8);
          keu('mo');
          xet();
        } } }, h('span', { class: 'n2-bao-trong' }, hinhB2(x.hinh), h('span', { class: 'n2-bao-chu', text: x.ten })), h('span', { class: 'n2-bao-ngoai', 'aria-hidden': 'true' }, h('i')), h('i', { class: 'n2-tich', 'aria-hidden': 'true' }, icon('check', { co: 22 })));
        return el;
      });
      if (lan_dau) {
        TET.forEach((_, i) => setTimeout(() => { if (k.el.isConnected && docTT('hat-giong').da_mo && k.than.querySelector('.n2-luoi-bao')) keu('lat'); }, 250 + i * 160));
        luu({ da_mo: true });
      }
      xet();
      return [h('div', { class: 'n2-luoi-bao' }, the), o_rieng, h('div', { class: 'n2-duoi' }, nhac.el, tiep.el)];
    },

    nv() {
      const tt = docTT('hat-giong');
      const cu = nhanVatB1();
      const ds = [...(cu.ten || cu.anh ? [{ id: 'cu', ten: cu.ten || HAT.nv_cu, hinh: 'dd_y' }] : []), ...NHAN_VAT.map((x) => ({ ...x, hinh: `nv_${x.id}` })), { id: 'khac', ten: HAT.nv_y, hinh: 'dd_y' }];
      const o = oViet({ nhan: HAT.dat_ten, goi_y: HAT.nv_o, ngan: true, dai: 30, gia_tri: docHat().ten, khi_go: (chu) => { dat(chuyen.KHOA_NV, chu); veChau(); xet(); } });
      const o_ten = h('label', { class: 'n2-dat-ten', hidden: !tt.nv }, h('span', { text: HAT.dat_ten }), o);
      const tiep = thanhBuoc(!!docHat().ten, () => { keuCanh('bup'); sang('muon'); });
      const xet = () => {
        const co = !!docHat().ten;
        tiep.b.disabled = !co;
        tiep.b.classList.toggle('moi-bam', co);
      };
      const nhom = nhomChon({ nhan: HAT.nv_hoi, ds, chon: tt.nv, lop: 'n2-nhan-vat', khi_doi: (id, el) => {
        const ten = id === 'khac' ? '' : dich(ds.find((x) => x.id === id).ten); // tên có sẵn thành chữ của em, theo ngôn ngữ đang dùng
        luu({ nv: id });
        o.value = id === 'cu' && !cu.ten ? '' : ten;
        dat(chuyen.KHOA_NV, o.value);
        o_ten.hidden = false;
        if (!o.value) o.focus();
        lapLanh(el, 7);
        veChau(o.value ? 0 : -1);
        xet();
        cuonToi(o_ten);
      } });
      if (cu.anh) kho.napAnhNho(nhom.el.querySelector('[data-id="cu"] img'), cu.anh);
      xet();
      return [h('h2', { class: 'n2-cau-to', text: HAT.nv_hoi }), nhom.el, o_ten, h('div', { class: 'n2-duoi' }, loiNhac('mai_noi', HAT.nv_nhac).el, tiep.el)];
    },

    muon() {
      const x = docHat();
      const tiep = thanhBuoc(!!x.muon, () => { keuCanh('bup'); sang('kho'); });
      const xet = () => {
        const co = !!docHat().muon;
        tiep.b.disabled = !co;
        tiep.b.classList.toggle('moi-bam', co);
      };
      const o = oViet({ nhan: HAT.muon_hoi(x.ten), goi_y: HAT.muon_o, dai: 120, gia_tri: docTT('hat-giong').muon || '', khi_go: (chu) => { luu({ muon: chu }); veChau(); xet(); } });
      const goi_y = h('div', { class: 'n2-goi-y', hidden: true }, h('p', { text: HAT.bi_loi }), (x.tet?.muon || HAT.muon_chung).map(dich).map((m) => h('button', { type: 'button', class: 'chip-goi-y', on: { click: () => {
        o.value = m;
        o.dispatchEvent(new Event('input'));
        o.focus();
        veChau(1);
      } } }, cuaEm(m))));
      const bi = nut(HAT.bi, { bieu_tuong: 'bulb', kieu: 'phu', on: () => { goi_y.hidden = false; bi.hidden = true; } });
      xet();
      return [chau, h('section', { class: 'the n2-muon' }, h('div', { class: 'n2-muon-dau' }, hinhNv(x, kho), h('h2', { text: HAT.muon_hoi(x.ten) })),
        h('div', { class: 'n2-muon-o' }, h('b', {}, cuaEm(x.ten), ' ', HAT.muon), o), h('div', { class: 'n2-muon-bi' }, bi, goi_y)),
      h('div', { class: 'n2-duoi' }, loiNhac('pai_do', x.ten_tet ? HAT.muon_nhac(thuongDau(dich(x.ten_tet))) : HAT.muon_o).el, tiep.el)];
    },

    kho() {
      const x = docHat();
      return [chau, h('section', { class: 'the n2-kho' }, hinhB2('pai_nghi', 'n2-kho-hinh'), h('div', {}, h('h2', { text: HAT.kho_hoi(x.ten) }), h('p', { text: HAT.kho_loi }))),
        h('div', { class: 'n2-duoi' }, h('p', { class: 'n2-cau-hat' }, cuaEm(cauHat())), thanhBuoc(true, () => {
          luu({ kho: true, buoc: 'xong' }, true);
          ve();
        }, HAT.kho_xong).el)];
    },

    xong() {
      const x = docHat();
      const the = h('section', { class: 'the n2-the-hat' }, x.tet ? hinhB2(`tet_${x.tet.id}`, 'n2-the-hat-tet') : hinhB2('dd_y', 'n2-the-hat-tet y'),
        h('div', { class: 'n2-the-hat-chu' }, h('p', { class: 'n2-the-hat-nho', text: x.ten_tet }), h('p', { class: 'n2-the-hat-cau' }, cuaEm(cauHat()))), hinhNv(x, kho));
      const nhac = chuyen.o_nha && chuyen.doiHat() ? loiNhac('mai_noi', PHIM_NHA.doi_hat).el : null; // em viết xong rồi mới đổi hạt giống
      k.xong({ tieu_de: HAT.xong, hinh: 'pai_nhay', noi_dung: [the, nhac], xem_lai: () => sang('tet') });
    },
  };

  const ve = () => {
    let { buoc = 'tet' } = docTT('hat-giong');
    const x = docHat();
    if (buoc !== 'tet' && !x.ten_tet) buoc = 'tet';
    else if (['muon', 'kho', 'xong'].includes(buoc) && !x.ten) buoc = 'nv';
    else if (['kho', 'xong'].includes(buoc) && !x.muon) buoc = 'muon';
    veChau();
    const ds = (MAN[buoc] || MAN.tet)();
    if (ds) k.ve(ds);
  };
  ve();
  return k;
}

// Hình nhân vật chính: một trong tám bạn, hoặc tranh em vẽ ở bài về nhà buổi 1, hoặc cây hoa khi em tự nghĩ nhân vật.
export function hinhNv(x, kho, lop = 'n2-nv-hinh') {
  if (x.nv) return hinhB2(`nv_${x.nv.id}`, lop);
  const img = hinhB2(x.nv_rieng === 'cu' ? 'but_ve' : 'chau_4', lop);
  const { anh } = nhanVatB1();
  if (x.nv_rieng === 'cu' && anh) kho.napAnhNho(img, anh);
  return img;
}
