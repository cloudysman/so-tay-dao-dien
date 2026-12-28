// Hoạt động 2, Tầng nào đây?: kéo từng thẻ vào đúng tầng của Ngôi nhà phim (thẻ xáo lại mỗi lần chơi).
// Đặt sai: thẻ trượt về, Mai nhắc câu hỏi của tầng đúng. Màn kết: số thẻ em xếp đúng ngay lần đầu.
import { CHUNG, TANG_NAO } from '../../noi_dung_b1.js';
import { h } from '../../ui.js';
import { dich } from '../../dich.js';
import { keu } from '../../am_thanh.js';
import { xao, lac, lapLanh } from '../../hieu_ung.js';
import { taoKeoTha, bayVao } from '../../keo_tha.js';
import { khungB1, oLoiNhac, manKet, nutTiep, nutChoiLai } from './khung.js';
import { nhaPhim } from './nha_phim.js';
import { luotMoi } from '../../ket_qua.js';

const theNho = () => h('i');

export function manTangNao() {
  const k = khungB1('tang-nao');
  const tong = TANG_NAO.the.length;

  const ket = (dung_ngay) => {
    const nha = nhaPhim(); // ngôi nhà đủ thẻ ở mọi tầng
    TANG_NAO.the.forEach((t) => nha.tang[t.tang].querySelector('.nha-dem').append(theNho()));
    k.than.replaceChildren(manKet({
      minh_hoa: nha.el,
      tieu_de: CHUNG.xep_dung(dung_ngay, tong),
      cau_noi: TANG_NAO.ket.cau_noi,
      cac_nut: [nutChoiLai(choi), nutTiep(TANG_NAO.ket.tiep, '#/b1/ai-lam')],
    }));
    k.xong();
  };

  function choi() {
    const bo = xao(TANG_NAO.the);
    let i = 0;
    let dung_ngay = 0;
    let sai_the_nay = false;
    const luot = luotMoi('tang-nao'); // các chỗ em đặt thử, để thầy xem trong PDF tổng kết
    let da_thu = [];
    const nha = nhaPhim({ nut: true });
    const nhac = oLoiNhac('mai_giai_thich', TANG_NAO.loi_dau);
    const dem = h('p', { class: 'kt-dem', 'aria-live': 'polite' });
    const o_the = h('div', { class: 'kt-o-the' });
    const san = h('div', { class: 'kt-san tn-san' },
      h('div', { class: 'tn-nha' }, nha.el),
      h('div', { class: 'kt-ben' }, dem, o_the, nhac.el));

    const kt = taoKeoTha({
      goc: san,
      cho_dat: Object.entries(nha.tang).map(([id, el]) => ({ id, el })),
      khiDat: (the, id) => {
        const t = bo[i];
        if (t.tang !== id) {
          sai_the_nay = true;
          da_thu.push(id);
          keu('sai');
          lac(nha.tang[id]);
          nhac.hien('mai_soi_kinh_lup', TANG_NAO.goi_y[t.tang], 'sai');
          return false;
        }
        if (!sai_the_nay) dung_ngay += 1;
        luot.them({ chu: t.chu, dung: t.tang, sai: da_thu });
        if (i + 1 >= tong) luot.xong();
        keu('dung');
        nhac.hien('pai_cuoi_lon', CHUNG.dung, 'dung');
        const tang = nha.tang[id];
        bayVao(the, tang).then(() => {
          if (!k.el.isConnected) { // em đã rời trò khi thẻ còn đang bay: thẻ cuối thì vẫn được sao
            if (i + 1 >= tong) k.xong({ im_lang: true });
            return;
          }
          the.remove();
          tang.querySelector('.nha-dem').append(theNho());
          lapLanh(tang);
          i += 1;
          if (i < tong) hienThe();
          else ket(dung_ngay);
        });
        return true;
      },
      khiChon: () => nhac.hien('mai_giai_thich', TANG_NAO.da_chon),
      khiChamTrong: () => nhac.hien('mai_giai_thich', TANG_NAO.chua_chon),
    });

    function hienThe() {
      sai_the_nay = false;
      da_thu = [];
      dem.textContent = dich(`Thẻ ${i + 1}/${tong}`);
      const the = h('button', { type: 'button', class: 'kt-the' }, h('span', { class: 'kt-the-chu', text: bo[i].chu }));
      kt.them(the);
      o_the.dataset.con = String(Math.min(2, tong - i - 1)); // số thẻ chờ phía sau (vẽ thành chồng thẻ)
      o_the.replaceChildren(the);
      if (i > 0) the.focus({ preventScroll: true });
    }

    hienThe();
    k.than.replaceChildren(san);
  }

  choi();
  return { el: k.el, don_dep: k.don_dep };
}
