// Hoạt động 3 buổi 2, Câu này ở phần mấy?, đi cùng slide trang 22: mỗi câu xếp đúng phần thì một chiếc đèn dọc đường rừng
// sáng lên và thỏ nhảy gần nhà thêm một bước. Đủ 4 câu thì em xét gợi ý "Thỏ mọc cánh bay về nhà.", rồi thỏ chạy về với mẹ.
// Các chỗ em đặt thử lưu bằng ket_qua.js (b2.cau-nay.dap_an), lượt xét gợi ý lưu ở b2.cau-nay.trang_thai.
import { CAU_NAY, CUU_DIEU, HOAT_DONG_B2 } from '../../noi_dung_b2.js';
import { PHAN } from '../../content.js';
import { datNgay } from '../../db.js';
import { h, icon, nut, chanChamTrong } from '../../ui.js';
import { keu } from '../../am_thanh.js';
import { xao, lac, lapLanh, phaoGiay, cuonToi } from '../../hieu_ung.js';
import { taoKeoTha, bayVao } from '../../keo_tha.js';
import { taoSanKhau } from '../../san_khau.js';
import { canhRung, HINH_THO, RONG_RUNG, CAO_RUNG } from '../../canh_tho.js';
import { phanMo } from '../../mat_ma.js';
import { luotMoi, docDapAn, demDung } from '../../ket_qua.js';
import { docCauNay, KHOA_CAU_NAY } from '../../buoi2.js';
import { guiSom } from '../../nop_ket_qua.js';
import { khungTro, oLoiNhac, nutChoiLai } from '../b1/khung.js';
import { manGoSo, manCho, napRoiVe, nguonTranh } from './cho_so.js';
import { anhThe } from './may_chieu.js';

const TONG = CAU_NAY.the.length;
const HINH = [...HINH_THO, ...CAU_NAY.the.map((x) => x.anh), 'tho_co_canh'];
const [NGHI_DUNG, NGHI_SAI] = [1200, 500]; // ms bỏ qua cú chạm thừa (chạm đúp) sau khi đặt đúng, đặt sai

export function manCauNay() {
  const k = khungTro(2, 'cau-nay', HOAT_DONG_B2);
  let don_buoc = null;
  k.don.add(() => don_buoc?.());

  const buocNao = () => {
    if (!phanMo('tho')) return 'go_so';
    if (docDapAn('cau-nay', 2)?.gan_nhat.xong !== true) return 'xep';
    return docCauNay().xet ? 'xong' : 'goi_y';
  };
  const duongRung = () => taoSanKhau({ nhan: 'Đường rừng đưa thỏ về nhà', lop: 'cn-rung', rong: RONG_RUNG, cao: CAO_RUNG });

  const BUOC = {
    go_so: () => manGoSo({ khi_dung: ve }),

    xep: () => {
      const bo = xao(CAU_NAY.the);
      const luot = luotMoi('cau-nay', 2); // các phần em đặt thử, để thầy biết em còn lẫn phần nào
      let i = 0;
      let da_thu = [];
      let the_nay = null; // thẻ câu đang hỏi; đang bay vào phần thì null
      let nghi_toi = 0;
      const sk = duongRung();
      const nhac = oLoiNhac('mai_giai_thich', CAU_NAY.loi_dau);
      const o_the = h('div', { class: 'kt-o-the cn-o-the' });
      const dem = h('p', { class: 'kt-dem', 'aria-live': 'polite' });
      const o = Object.fromEntries(Object.entries(PHAN).map(([p, x], j) => [p, h('button', { type: 'button', class: 'cn-o', style: { '--nen': x.nen, '--nhat': x.nhat } },
        h('span', { class: 'cn-o-ten' }, icon(x.icon, { co: 26 }), h('b', { text: `${j + 1}. ${x.ten}` })), h('span', { class: 'cn-o-hoi', text: x.hoi }))]));
      const san = h('div', { class: 'kt-san cn-san' },
        h('div', { class: 'cn-trai' }, sk.el, h('div', { class: 'cn-hang-o' }, Object.values(o))),
        h('div', { class: 'kt-ben cn-ben' }, dem, o_the, nhac.el));
      const dat = (the, p) => {
        const c = bo[i];
        if (c.phan !== p) {
          da_thu.push(p);
          nghi_toi = performance.now() + NGHI_SAI;
          keu('sai');
          lac(o[p]);
          nhac.hien('mai_soi_kinh_lup', CAU_NAY.goi_y[c.phan], 'sai');
          cuonToi(nhac.el);
          return false;
        }
        luot.them({ chu: c.chu, dung: c.phan, sai: da_thu });
        if (i + 1 >= TONG) luot.xong();
        keu('dung');
        nhac.hien('pai_cuoi_lon', CAU_NAY.dung, 'dung');
        const dien = canhRung({ tong: TONG, sang: i, them: 1 });
        i += 1;
        the_nay = null;
        nghi_toi = performance.now() + NGHI_DUNG;
        bayVao(the, o[p]).then(async () => {
          if (!k.el.isConnected) return;
          o[p].classList.add('da-dat');
          lapLanh(o[p]);
          the.remove();
          cuonToi(sk.el);
          const xong = sk.dien(dien);
          if (i < TONG) {
            hienThe();
            return;
          }
          dem.remove();
          if (await xong) ve();
        });
        return true;
      };
      const kt = taoKeoTha({
        goc: san,
        cho_dat: Object.entries(o).map(([id, el]) => ({ id, el })),
        khiDat: dat,
        khiChon: () => nhac.hien('mai_giai_thich', CAU_NAY.da_chon),
        // Mỗi lúc chỉ có một thẻ câu, nên em chạm thẳng vào phần là thẻ bay vào phần đó.
        khiChamTrong: (p) => { if (the_nay && performance.now() > nghi_toi) dat(the_nay, p); },
      });
      function hienThe() {
        da_thu = [];
        dem.textContent = `Câu ${i + 1}/${TONG}`;
        the_nay = h('button', { type: 'button', class: 'kt-the cn-the' }, anhThe(bo[i]), h('span', { class: 'cn-the-chu', text: bo[i].chu }));
        kt.them(the_nay);
        o_the.dataset.con = String(Math.min(2, TONG - i - 1));
        o_the.replaceChildren(the_nay);
        if (i > 0) the_nay.focus({ preventScroll: true });
      }
      hienThe();
      sk.hienCuoi(canhRung({ tong: TONG }));
      return { el: san, don_dep: sk.huy };
    },

    goi_y: () => {
      const sk = duongRung();
      const nhac = oLoiNhac('mai_giai_thich', CAU_NAY.hoi_ai);
      const lenh = h('div', { class: 'cn-lenh' });
      const chot = (xet, ly_do) => {
        datNgay(KHOA_CAU_NAY, { xet, ly_do });
        k.xong();
        guiSom();
        ve({ vua_xong: true });
      };
      const hoiLyDo = (ma) => {
        keu('cham');
        nut_xet.forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.ma === ma)));
        nhac.hien('pai_dang_nghi', `${CUU_DIEU.xet[ma].loi} ${CAU_NAY.hoi_vi_sao}`);
        lenh.replaceChildren(...[...CAU_NAY.ly_do[ma], CAU_NAY.ly_do_khac].map((c) => h('button', { type: 'button', class: 'chip-goi-y', on: { click: () => chot(ma, c) } }, c)));
        cuonToi(lenh);
        chanChamTrong(k.than);
      };
      const nut_xet = Object.entries(CUU_DIEU.xet).map(([ma, x]) => h('button', {
        type: 'button', class: `nut nut-to cd-nut-${ma}`, dataset: { ma }, 'aria-pressed': 'false', on: { click: () => hoiLyDo(ma) },
      }, icon(x.icon), h('span', { text: x.chu })));
      sk.hienCuoi(canhRung({ tong: TONG, sang: TONG }));
      return {
        el: h('div', { class: 'cn-ai' }, sk.el, h('div', { class: 'cn-ai-the' }, anhThe({ anh: 'tho_co_canh' }),
          h('div', { class: 'cn-ai-chu' },
            h('p', { class: 'cd-cau-lenh' }, icon('bolt', { co: 26, to_mau: true }), h('span', { text: `AI gợi ý: ${CAU_NAY.goi_y_ai}` })),
            nhac.el, h('div', { class: 'cd-ba-nut' }, nut_xet), lenh))),
        don_dep: sk.huy,
      };
    },

    xong: ({ vua_xong } = {}) => {
      const sk = duongRung();
      const ve_nha = canhRung({ tong: TONG, sang: TONG, ve_nha: true });
      if (vua_xong) sk.dien(ve_nha).then((het) => { if (het && k.el.isConnected) phaoGiay(); });
      else sk.hienCuoi(ve_nha);
      const dung = demDung(docDapAn('cau-nay', 2).gan_nhat);
      return {
        el: manCho({
          loi: `${CAU_NAY.ket} Em xếp đúng ngay lần đầu ${dung}/${TONG} câu.`, ghi_chu: CAU_NAY.toi_nay,
          truoc: sk.el,
          cac_nut: [
            nut('Xem thỏ về nhà', { bieu_tuong: 'player_play', kieu: 'phu', lop: 'nut-to', on: () => sk.dien(ve_nha) }),
            nutChoiLai(() => {
              choi_lai = true;
              ve();
            }),
          ],
        }),
        don_dep: sk.huy,
      };
    },
  };

  let choi_lai = false;
  function ve(kem) {
    don_buoc?.();
    const buoc = choi_lai ? 'xep' : buocNao();
    const b = BUOC[buoc](kem);
    choi_lai = false;
    don_buoc = b.don_dep || null;
    k.than.replaceChildren(b.el, ...(buoc === 'go_so' ? [] : [nguonTranh()]));
    window.scrollTo(0, 0);
    chanChamTrong(k.than);
  }
  napRoiVe(k, HINH, () => ve());
  return { el: k.el, don_dep: k.don_dep };
}
