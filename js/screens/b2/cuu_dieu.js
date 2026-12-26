// Hoạt động 2 buổi 2, Cứu diều, đi cùng slide trang 13, 17 và 21:
//   kho (trang 13): chạm thẻ nào khủng long diễn chuyện đó, rồi chọn chuyện làm khó khủng long cho phim của lớp
//   cho_goi_y (trang 14 tới 16): em vẽ trên giấy, chờ thầy tới trang 17
//   goi_y (trang 17): xem khủng long diễn từng gợi ý của AI, rồi Giữ, Đổi hay Đừng
//   chon: chọn một cách, máy chiếu phim 4 phần do em làm đạo diễn; xong (trang 21): xem phim của lớp trên màn hình của thầy
// Phần đã làm lưu ở b2.cuu-dieu.trang_thai (xem buoi2.js).
import { CUU_DIEU, HOAT_DONG_B2 } from '../../noi_dung_b2.js';
import { lay, datNgay } from '../../db.js';
import { h, icon, nut, chanChamTrong } from '../../ui.js';
import { keu } from '../../am_thanh.js';
import { keuCanh } from '../../tieng_canh.js';
import { lac, lapLanh, itChuyenDong, cuonToi } from '../../hieu_ung.js';
import { taoSanKhau } from '../../san_khau.js';
import { CANH, HINH_DIEU } from '../../canh_dieu.js';
import { anhCanh, chieuPhimLop, bangCau } from '../../phim_lop.js';
import { phanMo, nutGoSo } from '../../mat_ma.js';
import { docCuuDieu, cachPhim, KHOA_CUU_DIEU } from '../../buoi2.js';
import { guiSom } from '../../nop_ket_qua.js';
import { khungTro, oLoiNhac, nutTiep } from '../b1/khung.js';
import { manGoSo, manCho, napRoiVe, nguonTranh } from './cho_so.js';

const DAP_BANG = 950; // ms tấm bảng gõ che sân khấu trước khi diễn
const daoDien = () => lay('ho_so')?.biet_danh || 'của em';

// Sân khấu có bảng gõ: đập bảng "Cảnh 2 · Lần 1", rồi khủng long diễn; lời của cảnh hiện ở mép dưới.
function sanDien() {
  const loi = h('p', { class: 'cd-loi', 'aria-live': 'polite' });
  const [so_canh, ten] = [h('b'), h('span')];
  const bang = h('div', { class: 'cd-bang', hidden: true }, h('i', { class: 'cd-bang-can' }), h('div', { class: 'cd-bang-chu' }, so_canh, ten));
  const sk = taoSanKhau({ nhan: 'Sân khấu', khi_loi: (chu) => { loi.textContent = chu; } });
  const el = h('div', { class: 'cd-san-khau' }, sk.el, bang, loi);
  const lan = {}; // cảnh nào đã diễn mấy lần
  let luot = 0;
  // Màn nhỏ: em chạm thẻ ở dưới thì trang cuộn lên cho thấy sân khấu.
  const keoVaoMan = () => {
    const r = el.getBoundingClientRect();
    if (r.top < 0 || r.bottom > window.innerHeight) el.scrollIntoView({ block: 'start', behavior: itChuyenDong() ? 'auto' : 'smooth' });
  };
  return {
    el,
    mo: (canh) => sk.dien(canh),
    hienCuoi: (canh) => sk.hienCuoi(canh),
    // Trả về true khi cảnh diễn hết, false khi em đã chạm cảnh khác hoặc rời màn.
    async dien(ma, so) {
      luot += 1;
      const cua_toi = luot;
      lan[ma] = (lan[ma] || 0) + 1;
      so_canh.textContent = `Cảnh ${so} · Lần ${lan[ma]}`;
      ten.textContent = `Đạo diễn ${daoDien()}`;
      keoVaoMan();
      if (!itChuyenDong()) {
        bang.hidden = true;
        void bang.offsetWidth; // chạy lại hiệu ứng đập bảng
        bang.hidden = false;
        keuCanh('dap_bang');
        await new Promise((ok) => { setTimeout(ok, DAP_BANG); });
        if (cua_toi !== luot || !bang.isConnected) return false;
        bang.hidden = true;
      }
      return sk.dien(CANH[ma]);
    },
    huy: () => {
      luot += 1;
      sk.huy();
    },
  };
}

export function manCuuDieu() {
  const k = khungTro(2, 'cuu-dieu', HOAT_DONG_B2);
  let don_buoc = null;
  k.don.add(() => don_buoc?.());
  const luu = (moi) => datNgay(KHOA_CUU_DIEU, { ...docCuuDieu(), ...moi });

  const buocNao = () => {
    const tt = docCuuDieu();
    if (!phanMo('dieu_1')) return 'go_so';
    // Cả lớp đang ở trang 17 thì em vào muộn xét gợi ý luôn; lớp đã học xong thì em chơi từ đầu.
    if (!tt.kho && !Object.keys(tt.xet).length && (!phanMo('dieu_2') || phanMo('tho'))) return 'kho';
    if (!phanMo('dieu_2')) return 'cho_goi_y';
    if (CUU_DIEU.goi_y.some((g) => !tt.xet[g.id])) return 'goi_y';
    return tt.da_xem && tt.chon ? 'xong' : 'chon';
  };

  const BUOC = {
    go_so: () => manGoSo({ khi_dung: ve }),

    kho: () => {
      const xem = new Set(docCuuDieu().xem);
      const san = sanDien();
      const nhac = oLoiNhac('pai_co_y_tuong', CUU_DIEU.loi_kho);
      let dang = null; // chuyện đang trên sân khấu
      const nut_lay = nut(CUU_DIEU.nut_chon_kho, { bieu_tuong: 'check', kieu: 'chinh', lop: 'nut-to', on: () => {
        if (dang.id === 'ban') {
          keu('lac');
          lac(the[dang.id]);
          nhac.hien('mai_giai_thich', CUU_DIEU.hoi_ban);
          return;
        }
        keu('dung');
        luu({ kho: dang.id });
        guiSom();
        ve();
      } });
      nut_lay.hidden = true;
      const chon = async (x) => {
        dang = x;
        Object.entries(the).forEach(([id, el]) => el.setAttribute('aria-pressed', String(id === x.id)));
        nut_lay.hidden = true;
        nhac.hien('pai_ngac_nhien', CUU_DIEU.dang_dien);
        if (!await san.dien(x.canh, CUU_DIEU.kho.indexOf(x) + 1)) return;
        xem.add(x.id);
        luu({ xem: [...xem] });
        the[x.id].classList.add('da-xem');
        const du = xem.size === CUU_DIEU.kho.length;
        nut_lay.hidden = !du;
        if (du) cuonToi(nut_lay);
        nhac.hien('mai_soi_kinh_lup', du ? `${CUU_DIEU.hoi_kho} ${CUU_DIEU.chon_kho}` : `${CUU_DIEU.hoi_kho} ${CUU_DIEU.xem_them}`);
      };
      const the = Object.fromEntries(CUU_DIEU.kho.map((x) => [x.id, h('button', {
        type: 'button', class: `cd-the${xem.has(x.id) ? ' da-xem' : ''}`, 'aria-pressed': 'false', on: { click: () => chon(x) },
      }, anhCanh(CANH[x.canh]), h('span', { class: 'cd-the-chu', text: x.chu }), h('span', { class: 'cd-nhan cd-nhan-xem', text: CUU_DIEU.nhan_da_xem }))]));
      san.mo(CANH.muon);
      return {
        el: h('div', { class: 'cd-san' }, h('div', { class: 'cd-trai' }, san.el),
          h('div', { class: 'cd-phai' }, nhac.el, h('div', { class: 'cd-ds' }, Object.values(the)), h('div', { class: 'cd-lenh' }, nut_lay))),
        don_dep: san.huy,
      };
    },

    cho_goi_y: () => {
      const kho = CUU_DIEU.kho.find((x) => x.id === docCuuDieu().kho);
      return { el: manCho({
        loi: CUU_DIEU.cho_goi_y,
        truoc: h('div', { class: 'cd-da-chon' }, anhCanh(CANH[kho.canh]),
          h('p', {}, h('b', { text: CUU_DIEU.da_kho }), ` ${CUU_DIEU.mo_dau}, nhưng ${kho.cau}.`),
          kho.id === 'mua' ? h('p', { text: CUU_DIEU.da_kho_mua }) : null),
        cac_nut: [nutGoSo({ khi_dung: ve })],
      }) };
    },

    goi_y: () => {
      const xet = { ...docCuuDieu().xet };
      const san = sanDien();
      const nhac = oLoiNhac('mai_soi_kinh_lup', CUU_DIEU.loi_goi_y);
      let dang = null;
      const lenh = h('div', { class: 'cd-lenh' });
      const duXet = () => CUU_DIEU.goi_y.every((g) => xet[g.id]);
      const nutSangChon = () => nut(CUU_DIEU.nut_sang_chon, { bieu_tuong: 'movie', kieu: 'chinh', lop: 'nut-to moi-bam', on: ve });
      const hienLenh = (...con) => {
        lenh.replaceChildren(...con);
        if (con.length) cuonToi(lenh);
        chanChamTrong(k.than); // chạm đúp vào Đổi không bấm luôn Em nghĩ xong vừa hiện đúng chỗ đó
      };

      const nutXet = () => h('div', { class: 'cd-ba-nut' }, Object.entries(CUU_DIEU.xet).map(([ma, x]) => h('button', {
        type: 'button', class: `nut nut-to cd-nut-${ma}`, 'aria-pressed': String(xet[dang.id] === ma), on: { click: () => chonXet(ma) },
      }, icon(x.icon), h('span', { text: x.chu }))));
      const hoiXet = () => hienLenh(h('p', { class: 'cd-hoi' }, h('span', { text: CUU_DIEU.hoi_1 }), h('span', { text: CUU_DIEU.hoi_2 })), nutXet());

      const xongMotThe = (cau) => {
        const du = duXet();
        nhac.hien(du ? 'pai_cuoi_lon' : 'mai_mim_cuoi', du ? CUU_DIEU.du_xet : `${cau} ${CUU_DIEU.xem_them}`, du ? 'dung' : '');
        if (du) hienLenh(nutSangChon());
        else hienLenh(nutXet());
      };
      const chonXet = (ma) => {
        const g = dang;
        xet[g.id] = ma;
        luu({ xet: { ...xet }, chon: null, da_xem: false });
        keu('dung');
        veThe(g);
        lapLanh(the[g.id], 8);
        if (ma !== 'doi') {
          xongMotThe(CUU_DIEU.xet[ma].loi);
          return;
        }
        // Đổi: em tự nghĩ trước, bấm xong mới xem một cách đổi khác
        nhac.hien('mai_giai_thich', CUU_DIEU.hoi_doi);
        hienLenh(nut(CUU_DIEU.nut_nghi_xong, { bieu_tuong: 'bulb', kieu: 'chinh', lop: 'nut-to', on: async () => {
          hienLenh();
          nhac.hien('pai_co_y_tuong', `${CUU_DIEU.doi_khac} ${g.doi.chu}`);
          if (await san.dien(g.doi.canh, g.so) && dang === g) xongMotThe(CUU_DIEU.xet.doi.loi);
        } }));
      };
      const da_xem = new Set(Object.keys(xet));
      const chon = async (g) => {
        dang = g;
        Object.entries(the).forEach(([id, el]) => el.setAttribute('aria-pressed', String(id === g.id)));
        hienLenh();
        nhac.hien('pai_ngac_nhien', CUU_DIEU.dang_dien);
        if (!await san.dien(g.canh, g.so)) return;
        da_xem.add(g.id);
        veThe(g);
        nhac.hien('mai_soi_kinh_lup', `${g.kq} ${CUU_DIEU.hoi_xet}`);
        hoiXet();
      };
      const the = Object.fromEntries(CUU_DIEU.goi_y.map((g) => [g.id, h('button', { type: 'button', class: 'cd-y', 'aria-pressed': 'false', on: { click: () => chon(g) } })]));
      // Thẻ gợi ý: chưa diễn thì chỉ có chữ như slide; diễn rồi thì có tranh kết quả và nhãn em đã chọn.
      const veThe = (g) => {
        const x = CUU_DIEU.xet[xet[g.id]];
        the[g.id].replaceChildren(
          da_xem.has(g.id) ? anhCanh(CANH[g.canh]) : h('b', { class: 'cd-y-so', text: String(g.so) }),
          h('span', { class: 'cd-the-chu', text: `${da_xem.has(g.id) ? `${g.so}. ` : ''}${g.chu}` }),
          x ? h('span', { class: `cd-nhan cd-nut-${xet[g.id]}` }, icon(x.icon, { co: 20 }), h('span', { text: x.chu })) : '');
      };
      CUU_DIEU.goi_y.forEach(veThe);
      san.hienCuoi(CANH.mac_cay);
      if (duXet()) hienLenh(nutSangChon());
      return {
        el: h('div', { class: 'cd-san' },
          h('div', { class: 'cd-trai' }, h('p', { class: 'cd-cau-lenh' }, icon('bolt', { co: 26, to_mau: true }), h('span', { text: CUU_DIEU.cau_lenh })), san.el),
          h('div', { class: 'cd-phai' }, nhac.el, h('div', { class: 'cd-ds' }, Object.values(the)), lenh)),
        don_dep: san.huy,
      };
    },

    chon: () => {
      const { xet } = docCuuDieu();
      let ds = CUU_DIEU.goi_y.filter((g) => xet[g.id] !== 'dung').map((g) => (xet[g.id] === 'doi' ? `doi_${g.id}` : g.id));
      const bo_het = !ds.length;
      if (bo_het) ds = CUU_DIEU.goi_y.map((g) => `doi_${g.id}`);
      let chon = docCuuDieu().chon;
      if (!ds.includes(chon)) chon = ds.length === 1 ? ds[0] : null;
      const nhac = oLoiNhac('pai_co_y_tuong', bo_het ? CUU_DIEU.bo_ca_ba : CUU_DIEU.loi_chon);
      const lenh = h('div', { class: 'hang-nut' });
      const chieu = () => chieuPhimLop(chon, { tua: daoDien(), luu: false, khi_thoat: () => {
        if (!k.el.isConnected) return;
        if (!cachPhim(chon).hut) {
          chotPhim();
          return;
        }
        nhac.hien('mai_giai_thich', CUU_DIEU.chon_lai);
        lenh.replaceChildren(nut('Chọn cách khác', { bieu_tuong: 'repeat', kieu: 'phu', lop: 'nut-to', on: ve }),
          nut('Để phim kết như vậy', { bieu_tuong: 'check', kieu: 'chinh', lop: 'nut-to', on: chotPhim }));
      } });
      const chotPhim = () => {
        luu({ chon, da_xem: true });
        k.xong();
        guiSom();
        ve();
      };
      const nut_chieu = nut('Chiếu phim', { bieu_tuong: 'player_play', kieu: 'chinh', lop: 'nut-to', on: chieu });
      nut_chieu.disabled = !chon;
      const the = ds.map((cach) => h('button', {
        type: 'button', class: 'cd-the', dataset: { cach }, 'aria-pressed': String(cach === chon),
        on: { click: () => {
          chon = cach;
          keu('cham');
          the.forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.cach === cach)));
          nut_chieu.disabled = false;
          nut_chieu.classList.add('moi-bam');
          lenh.replaceChildren(nut_chieu);
        } },
      }, anhCanh(CANH[cachPhim(cach).canh]), h('span', { class: 'cd-the-chu', text: cachPhim(cach).chu })));
      lenh.append(nut_chieu);
      return { el: h('div', { class: 'cd-chon' }, nhac.el, h('div', { class: 'cd-ds-chon' }, the), lenh) };
    },

    xong: () => {
      const { chon } = docCuuDieu();
      return { el: manCho({
        loi: CUU_DIEU.da_phim,
        truoc: h('div', { class: 'cd-da-chon' }, anhCanh(CANH[`ket_${chon}`]), bangCau(chon)),
        cac_nut: [
          phanMo('tho') ? nutTiep('Trò tiếp theo: Câu này ở phần mấy?', '#/b2/cau-nay') : nutGoSo({ khi_dung: ve }),
          nut('Chiếu lại phim', { bieu_tuong: 'player_play', kieu: 'phu', lop: 'nut-to', on: () => chieuPhimLop(chon, { tua: daoDien(), luu: false }) }),
          nut('Chọn cách khác', { bieu_tuong: 'repeat', kieu: 'phu', lop: 'nut-to', on: () => { luu({ da_xem: false }); ve(); } }),
        ],
      }) };
    },
  };

  function ve() {
    don_buoc?.();
    const buoc = buocNao();
    const b = BUOC[buoc]();
    don_buoc = b.don_dep || null;
    k.than.replaceChildren(b.el, ...(buoc === 'go_so' ? [] : [nguonTranh()]));
    window.scrollTo(0, 0);
    chanChamTrong(k.than);
  }
  napRoiVe(k, HINH_DIEU, ve);
  return { el: k.el, don_dep: k.don_dep };
}
