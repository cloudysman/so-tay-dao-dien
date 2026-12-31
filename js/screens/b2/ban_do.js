// Bản đồ buổi 2: ngọn núi có chín điểm dừng. Khung chung ở screens/ban_do_chung.js; ở đây là chỗ của từng điểm trên tranh và
// Pai, Mai đi bộ từ điểm này sang điểm sau.
import { HOAT_DONG_B2, CHUNG } from '../../noi_dung_b2.js';
import { lay, datNgay } from '../../db.js';
import { h } from '../../ui.js';
import { hanhTrang, tramMo, tramXong, tramKe, thayDangMo } from '../../buoi2.js';
import { taoBanDo, viTri } from '../ban_do_chung.js';
import { hinhB2, thanhHanhTrang } from './khung_b2.js';

// Tâm chín khoảng đất trống, theo % của tranh: ban_do_ngang (màn ngang), ban_do_doc (màn đứng).
const NGANG = [[12.25, 82], [24.84, 76.33], [40.31, 71.83], [55.25, 66], [42.69, 53.94], [52.66, 43.11], [68.12, 38.72], [82.09, 33.78], [74.78, 23.61]];
const DOC = [[19.44, 82.01], [44.31, 77.92], [74.81, 71.49], [54.4, 63.26], [26.9, 56.56], [22.22, 45.69], [50.19, 37.43], [74.03, 28.61], [52.27, 18.47]];
// Chỗ Pai và Mai đứng (điểm giữa hai chân) khi em sắp làm từng hoạt động, chọn để không che số và tên các điểm dừng.
// Chỗ thứ mười là đỉnh núi, lúc em đã xong cả chín.
const DUNG_NGANG = [[12, 74.5], [24.5, 69], [30.5, 72.5], [66.5, 69], [33.5, 63.5], [42.5, 45], [61, 35.5], [92, 36], [62.5, 27], [89.5, 22.5]];
const DUNG_DOC = [[19.5, 77], [31, 75], [79, 66.5], [71, 60.5], [47, 58], [42.5, 51], [33, 35.5], [78, 23.5], [31, 20.5], [76, 16.5]];
const SO_TRAM = HOAT_DONG_B2.length;
const KHOA_DUNG = 'b2.ban_do.dung'; // chỗ Pai và Mai đang đứng, để lần sau đi tiếp từ đó
const choDung = (i) => viTri(DUNG_NGANG[i], DUNG_DOC[i]);

// Đường lên núi đi thẳng từ điểm này sang điểm sau: đoạn tới điểm i có ba chỗ sáng đèn.
const duongThang = (vi_tri, dau, co) => ({
  dau, co,
  doan: (i) => {
    const [x0, y0] = i ? vi_tri[i - 1] : dau;
    const [x1, y1] = vi_tri[i];
    return [1 / 3, 2 / 3, 1].map((t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t]);
  },
});

// Pai và Mai đứng ở điểm em sắp làm; vừa xong một điểm thì đi bộ sang điểm sau.
function veHaiBan(ke) {
  const toi = ke ? ke - 1 : SO_TRAM;
  const cu = lay(KHOA_DUNG);
  const tu = Number.isInteger(cu) && cu >= 0 && cu <= SO_TRAM ? cu : toi;
  const el = h('div', { class: 'bd-doi', 'aria-hidden': 'true', style: choDung(tu) }, hinhB2(ke ? 'pai_leo' : 'pai_co'), hinhB2(ke ? 'mai_leo' : 'mai_mung'));
  if (cu !== toi) datNgay(KHOA_DUNG, toi);
  if (tu !== toi) {
    requestAnimationFrame(() => requestAnimationFrame(() => {
      el.classList.add('di');
      for (const [ten, gia] of Object.entries(choDung(toi))) el.style.setProperty(ten, gia);
    }));
  }
  return el;
}

export const manBanDo = taoBanDo({
  so: 2, hoat_dong: HOAT_DONG_B2, tram: { tramMo, tramXong, tramKe, thayDangMo }, ngang: NGANG, doc: DOC,
  sang: { ngang: duongThang(NGANG, [16, 93], [8.5, 11]), doc: duongThang(DOC, [22, 90], [13.5, 7]) },
  banDong: veHaiBan, soMon: () => hanhTrang().filter(Boolean).length, thanhHanhTrang, hinh_tiep: 'mountain',
  chung: { ...CHUNG, ten: CHUNG.ten_nui, vao: CHUNG.vao_nui, tiep: CHUNG.leo_tiep, het_nho: CHUNG.nui_xong, het: 'Đỉnh núi!', het_loi: CHUNG.nui_xong_loi },
});
