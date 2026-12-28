// Hoạt động 9 (slide trang 21 đến 23): ba câu cuối buổi, trả lời xong thì em có vé, bốn khung tranh lên tàu sang buổi 3.
import { CHUNG, VE, CHANG } from '../../noi_dung_b2.js';
import { lay, coAnh } from '../../db.js';
import { h, nut } from '../../ui.js';
import { dich, cuaEm } from '../../dich.js';
import { keu } from '../../am_thanh.js';
import { keuCanh } from '../../tieng_canh.js';
import { lac, lapLanh, cuonToi, itChuyenDong } from '../../hieu_ung.js';
import { CHANG_4, KHOA_KHUNG, docTT, luuTT, docHat } from '../../buoi2.js';
import { khungB2, loiNhac, nhomChon, hinhB2, khoAnh } from './khung_b2.js';
import { hinhNv } from './hat_giong.js';

const TRON = [2, 0, 3, 1]; // thứ tự bày bốn chặng ở câu 1

export function manVeRaCua() {
  const k = khungB2('ve-ra-cua', { ten_ve: CHUNG.len_dinh });
  const kho = khoAnh(k);
  const luu = (moi, gui) => luuTT('ve-ra-cua', moi, { gui });

  const cauSo = (so, chu) => h('div', { class: 'n2-hoi nho' }, h('span', { class: 'n2-so-cau', text: `${so}/3` }), h('h2', { text: chu }));
  const sang = (buoc) => { luu({ buoc }, true); ve(); };

  const CAU = {
    1() {
      const nhac = loiNhac('pai_nghi', VE.c1_nhac);
      const nui = h('div', { class: 'n2-ve-nui' }, CHANG_4.map((p, i) => h('span', { style: { '--mau': CHANG[p].nen } }, h('b', { text: String(i + 1) }))));
      let toi = 0;
      const the = TRON.map((n) => {
        const p = CHANG_4[n];
        const el = h('button', { type: 'button', class: 'n2-ve-chang', style: { '--mau': CHANG[p].nen }, on: { click: () => {
          if (el.disabled) return;
          if (n !== toi) {
            lac(el);
            nhac.hien('mai_chi', VE.c1_sai);
            return;
          }
          el.disabled = true;
          el.classList.add('dung');
          nui.children[n].classList.add('sang');
          nui.children[n].append(dich(CHANG[p].ten));
          keu('dung');
          toi += 1;
          if (toi === 4) {
            nhac.hien('pai_nhay', VE.c1_dung, 'dung');
            luu({ c1: true, buoc: 2 }, true);
            const hen = setTimeout(ve, itChuyenDong() ? 300 : 1500);
            k.don.add(() => clearTimeout(hen));
          }
        } } }, h('span', { text: CHANG[p].ten }));
        return el;
      });
      return [cauSo(1, VE.c1), nui, h('div', { class: 'n2-ve-ds' }, the), h('div', { class: 'n2-duoi' }, nhac.el)];
    },
    2() {
      const tt = docTT('ve-ra-cua');
      const tiep = nut('Tiếp', { bieu_tuong: 'chevron_right', kieu: 'chinh', lop: 'nut-to', on: () => sang(3) });
      const ds = CHANG_4.map((p, i) => ({ id: p, ten: `${i + 1}. ${dich(CHANG[p].ten)}`, mau: CHANG[p].nen }));
      const xet = (c) => { tiep.disabled = !c.length; tiep.classList.toggle('moi-bam', !!c.length); };
      xet(tt.c2 || []);
      return [cauSo(2, VE.c2), nhomChon({ nhan: VE.c2, ds, chon: tt.c2, nhieu: true, lop: 'n2-doi to', khi_doi: (c, el) => { luu({ c2: c }); lapLanh(el, 5); xet(c); } }).el,
        h('div', { class: 'n2-duoi' }, loiNhac('mai_noi', VE.c2_loi).el, h('div', { class: 'hang-nut' }, nut('Câu trước', { bieu_tuong: 'arrow_left', kieu: 'phu', on: () => sang(1) }), tiep))];
    },
    3() {
      const tt = docTT('ve-ra-cua');
      const nhac = loiNhac('ai_noi', VE.c3_loi);
      const nhan = nut(VE.nhan_ve, { bieu_tuong: 'star', kieu: 'chinh', lop: 'nut-to', on: () => { luu({ buoc: 'xong' }, true); ve(true); } });
      const xet = () => {
        const x = docTT('ve-ra-cua');
        nhan.disabled = !(x.c3?.length && x.quyet === 'em');
        nhan.classList.toggle('moi-bam', !nhan.disabled);
        if (!nhan.disabled) cuonToi(nhan);
      };
      const giup = nhomChon({ nhan: VE.c3, ds: VE.ai_giup, chon: tt.c3, nhieu: true, rieng: 'chua', lop: 'n2-ba', khi_doi: (c) => { luu({ c3: c }); xet(); } });
      const quyet = nhomChon({ nhan: VE.quyet, ds: [{ id: 'em', ten: VE.em }, { id: 'ai', ten: VE.ai }], chon: tt.quyet, lop: 'n2-doi to', khi_doi: (id, el) => {
        luu({ quyet: id });
        if (id === 'em') { nhac.hien('pai_nhay', VE.quyet_dung, 'dung'); lapLanh(el, 8); } else { nhac.hien('mai_chi', VE.quyet_sai); lac(el); }
        xet();
      } });
      nhan.disabled = true;
      xet();
      return [cauSo(3, VE.c3), giup.el, h('div', { class: 'n2-quyet' }, h('p', { text: VE.quyet }), quyet.el),
        h('div', { class: 'n2-duoi' }, nhac.el, h('div', { class: 'hang-nut' }, nut('Câu trước', { bieu_tuong: 'arrow_left', kieu: 'phu', on: () => sang(2) }), nhan))];
    },
  };

  // Đoàn tàu: bốn toa mang bốn khung tranh, toa cuối chở nhân vật chính.
  const doanTau = (chay) => {
    const el = h('div', { class: `n2-tau${chay ? ' chay' : ''}` }, hinhB2('nen_ga', 'n2-tau-nen', 'Đoàn tàu chở bốn khung tranh của em'),
      KHOA_KHUNG.map((khoa, i) => {
        const img = h('img', { alt: '', hidden: !coAnh(khoa) });
        if (coAnh(khoa)) kho.napAnhNho(img, khoa);
        return h('div', { class: `n2-toa n2-toa-${i + 1}`, style: { '--mau': CHANG[CHANG_4[i]].nen, '--tre': `${0.5 + i * 0.35}s` } }, img, coAnh(khoa) ? null : h('b', { text: String(i + 1) }));
      }), h('div', { class: 'n2-toa n2-toa-5', style: { '--mau': '#FFF3D1', '--tre': '1.9s' } }, hinhNv(docHat(), kho, 'n2-toa-nv')));
    return el;
  };

  const ve = (moi = false) => {
    const { buoc = 1 } = docTT('ve-ra-cua');
    if (buoc !== 'xong') {
      k.ve((CAU[buoc] || CAU[1])());
      return;
    }
    const ten = String(lay('ho_so')?.biet_danh || '');
    k.xong({ tieu_de: VE.co_ve, hinh: 'pai_luon', noi_dung: [
      h('div', { class: `n2-ve${moi ? ' moi' : ''}` }, hinhB2('ve_tau', 'n2-ve-nen'), h('div', { class: 'n2-ve-chu' }, h('p', { class: 'n2-ve-ten', text: VE.ten_ve }), h('p', { class: 'n2-ve-ga', text: VE.ga }), ten ? h('p', { class: 'n2-ve-khach' }, VE.khach, ' ', h('b', {}, cuaEm(ten))) : null), h('div', { class: 'n2-ve-cuong' }, hinhNv(docHat(), kho, 'n2-ve-nv'))),
      doanTau(moi), h('p', { class: 'n2-loi-giua', text: VE.mang })], xem_lai: () => sang(1) });
    if (moi) keuCanh('tau');
  };
  ve();
  return k;
}
