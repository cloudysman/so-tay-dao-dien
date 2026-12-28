// Hoạt động 3, Ai làm việc này?: kéo từng thẻ việc làm phim vào ô Người, Cùng làm hoặc AI.
// Thẻ ghi tầng của việc đó (màu, biểu tượng). Đặt đúng: Pai nói lý do ngắn. Đặt sai: thẻ trượt về, Mai gợi ý.
// Màn kết tổng kết theo tầng: mỗi tầng có những ô nào.
import { TANG, tenTang } from '../../content.js';
import { CHUNG, AI_LAM } from '../../noi_dung_b1.js';
import { h, icon } from '../../ui.js';
import { dich } from '../../dich.js';
import { keu } from '../../am_thanh.js';
import { xao, lac, lapLanh } from '../../hieu_ung.js';
import { taoKeoTha, bayVao } from '../../keo_tha.js';
import { khungB1, oLoiNhac, manKet, nutTiep, nutChoiLai } from './khung.js';
import { nhaPhim } from './nha_phim.js';
import { luotMoi } from '../../ket_qua.js';

const chipTang = (id) => h('span', { class: 'chip', style: { '--nen': TANG[id].nen, '--chu': TANG[id].chu } },
  icon(TANG[id].icon, { co: 20 }), h('span', { text: tenTang(id) }));

const nhanO = (x) => h('span', { class: 'al-nhan' }, h('span', { class: 'emoji', 'aria-hidden': 'true', text: x.hinh }), h('span', { text: x.ten }));

// Ngôi nhà phim, mỗi tầng ghi các ô có việc ở tầng đó (Người, Cùng làm, AI).
function nhaTongKet() {
  const nha = nhaPhim();
  for (const x of AI_LAM.o) {
    const co_tang = new Set(AI_LAM.the.filter((t) => t.ai === x.id).map((t) => t.tang));
    co_tang.forEach((id) => nha.tang[id].querySelector('.nha-dem').append(nhanO(x)));
  }
  return nha.el;
}

export function manAiLam() {
  const k = khungB1('ai-lam');
  const tong = AI_LAM.the.length;

  const ket = (dung_ngay) => {
    k.than.replaceChildren(manKet({
      minh_hoa: nhaTongKet(),
      tieu_de: CHUNG.xep_dung(dung_ngay, tong),
      noi_dung: h('p', { class: 'b1-tom-tat', text: AI_LAM.ket.tom_tat }),
      cau_noi: AI_LAM.ket.cau_noi,
      cac_nut: [nutChoiLai(choi), nutTiep(AI_LAM.ket.tiep, '#/b1/sach-lat')],
    }));
    k.xong();
  };

  function choi() {
    const bo = xao(AI_LAM.the);
    let i = 0;
    let dung_ngay = 0;
    let sai_the_nay = false;
    const luot = luotMoi('ai-lam'); // các chỗ em đặt thử, để thầy xem trong PDF tổng kết
    let da_thu = [];
    const nhac = oLoiNhac('mai_giai_thich', AI_LAM.loi_dau);
    const dem = h('p', { class: 'kt-dem', 'aria-live': 'polite' });
    const o_the = h('div', { class: 'kt-o-the' });
    const o = {};
    const hang_o = h('div', { class: 'al-hang-o' }, AI_LAM.o.map((x) => {
      o[x.id] = h('button', { type: 'button', class: `al-o al-${x.id}`, 'aria-label': `Ô ${x.ten}` },
        h('span', { class: 'al-hinh emoji', 'aria-hidden': 'true', text: x.hinh }),
        h('strong', { class: 'al-ten', text: x.ten }),
        h('span', { class: 'al-dem', 'aria-hidden': 'true' }));
      return o[x.id];
    }));
    const san = h('div', { class: 'kt-san al-san' },
      h('div', { class: 'al-tren' }, h('div', { class: 'al-cho-the' }, dem, o_the), nhac.el),
      hang_o);

    const kt = taoKeoTha({
      goc: san,
      cho_dat: AI_LAM.o.map((x) => ({ id: x.id, el: o[x.id] })),
      khiDat: (the, id) => {
        const t = bo[i];
        if (t.ai !== id) {
          sai_the_nay = true;
          da_thu.push(id);
          keu('sai');
          lac(o[id]);
          nhac.hien('mai_soi_kinh_lup', AI_LAM.goi_y[t.ai], 'sai');
          return false;
        }
        if (!sai_the_nay) dung_ngay += 1;
        luot.them({ chu: t.chu, dung: t.ai, sai: da_thu });
        if (i + 1 >= tong) luot.xong();
        keu('dung');
        nhac.hien('pai_cuoi_lon', `${dich(CHUNG.dung)} ${dich(t.vi_sao)}`, 'dung');
        bayVao(the, o[id]).then(() => {
          if (!k.el.isConnected) { // em đã rời trò khi thẻ còn đang bay: thẻ cuối thì vẫn được sao
            if (i + 1 >= tong) k.xong({ im_lang: true });
            return;
          }
          the.remove();
          o[id].querySelector('.al-dem').append(h('i', { style: { '--nen': TANG[t.tang].nen, '--chu': TANG[t.tang].chu } },
            icon(TANG[t.tang].icon, { co: 18 })));
          lapLanh(o[id]);
          i += 1;
          if (i < tong) hienThe();
          else ket(dung_ngay);
        });
        return true;
      },
      khiChon: () => nhac.hien('mai_giai_thich', AI_LAM.da_chon),
      khiChamTrong: () => nhac.hien('mai_giai_thich', AI_LAM.chua_chon),
    });

    function hienThe() {
      sai_the_nay = false;
      da_thu = [];
      const t = bo[i];
      dem.textContent = dich(`Thẻ ${i + 1}/${tong}`);
      const the = h('button', { type: 'button', class: 'kt-the al-the', style: { '--nen': TANG[t.tang].nen } },
        chipTang(t.tang), h('span', { class: 'kt-the-chu', text: t.chu }));
      kt.them(the);
      o_the.dataset.con = String(Math.min(2, tong - i - 1));
      o_the.replaceChildren(the);
      if (i > 0) the.focus({ preventScroll: true });
    }

    hienThe();
    k.than.replaceChildren(san);
  }

  choi();
  return { el: k.el, don_dep: k.don_dep };
}
