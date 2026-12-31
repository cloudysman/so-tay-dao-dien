// Bản đồ buổi 3: đường tàu từ sân ga về làng. Rạp chiếu thử ở sân ga, tám hoạt động sau ở tám khoảng đất; tàu của em chạy trên ray từ
// chỗ cũ tới chỗ mới. Khung chung ở screens/ban_do_chung.js.
import { HOAT_DONG_B3, CHUNG_B3 } from '../../noi_dung_b3.js';
import { lay, datNgay } from '../../db.js';
import { h } from '../../ui.js';
import { itChuyenDong } from '../../hieu_ung.js';
import { keuCanh } from '../../tieng_canh.js';
import { phaoTet, coPhatSang } from '../../hieu_ung_b3.js';
import { suKienNop } from '../../nop_ket_qua.js';
import { dangChoThay, docTau, hanhTrangB3, tramMo, tramXong, tramKe, thayDangMo, thayMoi } from '../../buoi3.js';
import { taoBanDo } from '../ban_do_chung.js';
import { tauCuaAi } from '../chon_be.js';
import { baoTinThay, hinhB3, thanhHanhTrang } from './khung_b3.js';
import { mauToa } from './tau.js';

// Chỗ của chín điểm dừng, theo % của tranh: ban_do_ngang (màn ngang), ban_do_doc (màn đứng). Điểm đầu là sân ga.
const NGANG = [[11.4, 75], [31.4, 77.4], [52.4, 76.6], [72.1, 72.3], [79.1, 52.9], [61.2, 48.6], [44.4, 44.7], [53.8, 26], [72.4, 26.9]];
const DOC = [[18.5, 85.5], [54.7, 81.8], [78.8, 68.4], [25, 62], [66.3, 51.6], [26, 43.8], [64.3, 30.3], [32.8, 24.8], [70, 20.9]];
// Giữa hai thanh ray, đi từ sân ga về làng.
const RAY_NGANG = [[17.5, 84.5], [22, 84.3], [28, 84.2], [35, 84], [43, 83.6], [50, 83], [57, 82], [64, 80.6], [70, 78.8], [75, 76.4], [79, 73.4], [82, 69.5], [83.3, 65], [82, 60.5], [79, 57],
  [75, 54.6], [70, 53.4], [64, 52.8], [57, 52.2], [50, 51.2], [44, 49.6], [40, 47.2], [37, 43.6], [35.8, 39.6], [36.2, 36], [38.2, 33], [41.5, 31], [46, 30], [51, 29.6], [56, 29],
  [60.5, 27.6], [63.4, 25.2], [65.6, 22.2], [68, 20.2], [71, 19.5], [73.6, 19.3]];
const RAY_DOC = [[33, 88.8], [42, 88.4], [52, 87.4], [62, 85.5], [70, 83.2], [75.5, 80.4], [78.3, 77.6], [78.3, 74.7], [76, 71.9], [71, 69.7], [64, 67.9], [56, 66.8], [48, 66], [42, 64.7],
  [38.5, 62.7], [38.5, 60.7], [42.5, 59.1], [50, 58], [59, 57], [68, 56.1], [76, 54.9], [81, 53.3], [83.2, 51.1], [82.5, 48.9], [79.5, 46.7], [74, 44.7], [67, 43.3], [59, 42.2], [50, 41.2],
  [41, 40.4], [31, 39.5], [22.5, 38.1], [16, 36], [13.8, 33.5], [15.5, 31.1], [20.5, 29.4], [29, 28.4], [37, 27.4], [43, 26], [47.5, 24.2], [49.3, 21.9], [51, 19.8], [54.5, 18.3], [60, 17.5], [65, 17.5]];
// Đầu tàu đỗ ở điểm nào của đường ray (số thứ tự, có thể lẻ) khi em sắp làm từng hoạt động; chỗ cuối là cổng làng.
const DO_NGANG = [1, 4.4, 7.4, 10.4, 15.5, 18.4, 22.5, 30.3, 32.5, 34.6];
const DO_DOC = [0.3, 4.6, 6.2, 15, 21, 29.2, 34.4, 38.9, 40.9, 42.5];
const SO_TRAM = HOAT_DONG_B3.length;
const KHOA_DUNG = 'b3.ban_do.dung'; // tàu đang đỗ ở điểm nào, để lần sau chạy tiếp từ đó
const CHO_CUON = 350; // ms: app.js đưa màn mới về đầu trang rồi mới cuộn
const LE_CUON = 16; // px: ga sắp làm cách thẻ mời và thanh hành trang ít nhất chừng này
const manDung = () => window.matchMedia('(max-aspect-ratio: 11/10)').matches;

// Tranh ngang 16:9, tranh dọc 9:16: đổi % sang cùng một đơn vị để đo dài và lấy góc.
const daiDuong = (ray, [rong, cao]) => {
  const diem = ray.map(([x, y]) => [x * rong, y * cao]);
  const dai = [0];
  for (let i = 1; i < diem.length; i += 1) dai.push(dai[i - 1] + Math.hypot(diem[i][0] - diem[i - 1][0], diem[i][1] - diem[i - 1][1]));
  const tai = (s) => { // chỗ cách đầu đường s đơn vị: [x%, y%, góc nghiêng]
    const s1 = Math.max(0, Math.min(dai[dai.length - 1], s));
    let i = 1;
    while (i < dai.length - 1 && dai[i] < s1) i += 1;
    const k = (s1 - dai[i - 1]) / (dai[i] - dai[i - 1] || 1);
    const [a, b] = [diem[i - 1], diem[i]];
    return [(a[0] + (b[0] - a[0]) * k) / rong, (a[1] + (b[1] - a[1]) * k) / cao, Math.atan2(b[1] - a[1], b[0] - a[0])];
  };
  return { tai, taiSo: (so) => dai[Math.floor(so)] + (so % 1) * ((dai[Math.floor(so) + 1] ?? dai[Math.floor(so)]) - dai[Math.floor(so)]) };
};
const DUONG = { ngang: daiDuong(RAY_NGANG, [16, 9]), doc: daiDuong(RAY_DOC, [9, 16]) };

// Một chuyến tàu nhỏ trên bản đồ: đầu tàu, rồi các toa em đã lắp. Mỗi toa đi sau đầu tàu một quãng đều nhau.
function veTau(ke) {
  const toi = ke ? ke - 1 : SO_TRAM;
  const cu = lay(KHOA_DUNG);
  const tu = Number.isInteger(cu) && cu >= 0 && cu <= SO_TRAM ? cu : toi;
  if (cu !== toi) datNgay(KHOA_DUNG, toi);
  const toa = tramXong('doan-tau') ? docTau()?.toa || [] : [];
  const xe = ['dau_tau', ...toa.map((t) => `toa_${mauToa(t)}`)].map((ten) => h('span', { class: 'b3-bd-xe' }, hinhB3(ten)));
  const el = h('div', { class: 'b3-bd-tau', 'aria-hidden': 'true' }, [...xe].reverse());
  const dat = (ty_le) => {
    const doc = manDung();
    const { tai, taiSo } = DUONG[doc ? 'doc' : 'ngang'];
    const cho = doc ? DO_DOC : DO_NGANG;
    const dau = taiSo(cho[tu]) + (taiSo(cho[toi]) - taiSo(cho[tu])) * ty_le;
    const quang = doc ? 119 : 100; // khoảng cách giữa hai toa liền nhau, gần bằng bề rộng một toa (.b3-bd-xe)
    xe.forEach((x, i) => {
      const s = dau - i * quang;
      const [l, t, goc] = tai(s);
      const sang_phai = Math.cos(goc) >= 0; // tranh vẽ tàu quay đầu sang trái: chạy sang phải thì lật lại
      const nghieng = (sang_phai ? 0.7 : -0.7) * Math.max(-26, Math.min(26, (Math.asin(Math.sin(goc)) * 180) / Math.PI));
      x.style.left = `${l}%`;
      x.style.top = `${t}%`;
      x.style.opacity = s < 0 ? '0' : '1';
      x.firstChild.style.transform = `rotate(${nghieng}deg)${sang_phai ? ' scaleX(-1)' : ''}`;
    });
  };
  const doiCo = () => { if (el.isConnected) dat(1); else window.removeEventListener('resize', doiCo); };
  window.addEventListener('resize', doiCo);
  if (tu === toi || itChuyenDong()) {
    dat(1);
    return el;
  }
  dat(0);
  const DAI = 2600;
  let bat_dau = 0;
  const chay = (nay) => {
    if (!el.isConnected && bat_dau) return;
    bat_dau = bat_dau || nay;
    const p = Math.min(1, (nay - bat_dau) / DAI);
    dat(p < 0.5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2);
    if (p < 1) requestAnimationFrame(chay);
  };
  setTimeout(() => { if (el.isConnected) { keuCanh('tau'); requestAnimationFrame(chay); } }, 500);
  return el;
}

// Đường sáng: các đốm sáng trên ray từ chỗ đỗ trước tới chỗ đỗ của điểm i, và khoảng đất của điểm đó.
const duongSang = (duong, vi_tri, cho, co) => ({
  dau: vi_tri[0], co,
  doan: (i) => {
    const [a, b] = [i ? duong.taiSo(cho[i - 1]) : 0, duong.taiSo(cho[i])];
    return [0.25, 0.5, 0.75, 1].map((k) => duong.tai(a + (b - a) * k)).concat([vi_tri[i]]);
  },
});

const banDo = taoBanDo({
  so: 3, hoat_dong: HOAT_DONG_B3, tram: { tramMo, tramXong, tramKe, thayDangMo, thayMoi }, ngang: NGANG, doc: DOC,
  sang: { ngang: duongSang(DUONG.ngang, NGANG, DO_NGANG, [14, 17]), doc: duongSang(DUONG.doc, DOC, DO_DOC, [24, 11]) },
  dangCho: dangChoThay, dauThe: tauCuaAi, banDong: veTau, soMon: () => hanhTrangB3().filter(Boolean).length, thanhHanhTrang, hinh_tiep: 'train', lop: 'bd-3',
  mung: () => phaoTet(90),
  chung: { ...CHUNG_B3, ten: CHUNG_B3.ten_tau, het_nho: 'Buổi 3' },
});

// Màn đứng, bản đồ dài hơn màn: trôi tới điểm em sắp làm. Thẻ mời dính trên cùng, thanh hành trang nằm dưới, vòng và tên của điểm ấy đứng giữa
// hai thứ đó.
function toiDiemKe(el) {
  const ke = el.querySelector('.bd-tram.ke');
  if (!ke || !manDung()) return;
  const [nut, ten] = [...ke.children].map((x) => x.getBoundingClientRect());
  const [tren, day] = [Math.min(nut.top, ten.top), Math.max(nut.bottom, ten.bottom)];
  const [viec, duoi] = [el.querySelector('.bd-viec'), el.querySelector('.ht-thanh').getBoundingClientRect().top];
  if (tren > viec.getBoundingClientRect().bottom + LE_CUON && day < duoi - LE_CUON) return;
  window.scrollBy({ top: (tren + day - viec.offsetHeight - duoi) / 2, behavior: itChuyenDong() ? 'auto' : 'smooth' });
}

export function manBanDo3() {
  const man = banDo();
  const hen = setTimeout(() => toiDiemKe(man.el), CHO_CUON);
  suKienNop.addEventListener('duyet', man.ve); // thầy đóng dấu: món thứ tám sáng lên
  const don = [man.don_dep, () => clearTimeout(hen), coPhatSang(man.el), baoTinThay(), () => suKienNop.removeEventListener('duyet', man.ve)];
  return { ...man, don_dep: () => don.forEach((fn) => fn()) };
}
