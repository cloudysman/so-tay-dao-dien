// Đoàn tàu dựng trong trang: đầu tàu, toa có cửa sổ nhìn vào cảnh, biển báo giữa hai toa, sân có trời, làng, ray, cỏ. Mọi cỡ tính theo
// --r, bề rộng một toa (css/b3.css). Tranh vẽ đầu tàu quay sang trái nên toa 1 đứng ngay sau đầu tàu và đọc từ trái sang phải.
import { BON_HOI } from '../../noi_dung_b3.js';
import { CHANG } from '../../noi_dung_b2.js';
import { h, icon } from '../../ui.js';
import { cuaEm, dich } from '../../dich.js';
import { itChuyenDong } from '../../hieu_ung.js';
import { bienGiua, denToa, tranhToa } from '../../buoi3.js';
import { hinhB3 } from './khung_b3.js';

// Màu trời phủ lên cảnh theo lúc của toa; ảnh kỷ niệm (ky_niem.js) dùng chung.
export const SAC_TROI = {
  sang_som: 'rgba(255, 190, 150, .3)', trua: 'rgba(255, 244, 200, .14)', chieu: 'rgba(255, 150, 60, .3)', toi: 'rgba(18, 26, 92, .46)', giao_thua: 'rgba(14, 12, 74, .52)', mung_1: 'rgba(255, 214, 120, .22)',
};

const TOC_DO_DAO = 0.12; // px mỗi ms

// Toa giữ màu của nó khi đổi chỗ: màu theo mã toa.
export const mauToa = (t) => ((Number(t.id.slice(1)) - 1) % 6) + 1;

// Một người: tranh có sẵn, ảnh em vẽ, hoặc chỉ có tên (cửa sổ toa hẹp nên chỉ hiện chữ cái đầu).
export function hinhMotNguoi(kho, x, lop = 'b3-ng') {
  if (x.khoa) {
    const anh = h('img', { class: `${lop} anh-em`, alt: '' });
    kho.napAnhNho(anh, x.khoa);
    return anh;
  }
  return x.hinh ? hinhB3(x.hinh, lop) : h('b', { class: `${lop} chi-ten` }, cuaEm(lop === 'b3-ng' ? [...x.ten][0].toUpperCase() : x.ten));
}

// Cảnh nhìn qua cửa sổ một toa.
export function cuaSo(kho, tau, t) {
  const canh = tranhToa(tau, t);
  const el = h('span', { class: `b3-cua${canh ? '' : ' trong'}` });
  if (!canh) {
    el.append(h('b', { 'aria-hidden': 'true', text: '?' }));
    return el;
  }
  const nen = canh.khoa ? h('img', { class: 'b3-canh', alt: '' }) : hinhB3(canh.hinh, 'b3-canh');
  if (canh.khoa) kho.napAnhNho(nen, canh.khoa);
  el.append(nen);
  if (SAC_TROI[canh.luc]) el.append(h('i', { class: 'b3-sac', style: { backgroundColor: SAC_TROI[canh.luc] } }));
  if (canh.nguoi.length) el.append(h('span', { class: `b3-nguoi co-${Math.min(4, canh.nguoi.length)}` }, canh.nguoi.slice(0, 4).map((x) => hinhMotNguoi(kho, x))));
  return el;
}

// Bốn đèn: câu nào có câu trả lời thì sáng vàng, đủ cả bốn thì sáng xanh.
export const bonDen = (den) => {
  const du = BON_HOI.every((x) => den[x.id]);
  return h('span', { class: 'b3-den', 'aria-hidden': 'true' }, BON_HOI.map((x) => hinhB3(den[x.id] ? (du ? 'den_xanh' : 'den_vang') : 'den_tat')));
};

// Thân một toa. mau: 1 đến 6; cua: phần nhìn qua cửa sổ; den: bốn đèn; chip: [số, chữ, màu] trên nóc; the, thuoc: thẻ và thuộc tính.
export function khungToa({ mau, cua, den = null, chip = null, the = 'span', lop = '', thuoc = {} }) {
  return h(the, { ...thuoc, class: `b3-toa ${lop}`.trim() }, cua, hinhB3(`toa_${mau}`, 'b3-than'), hinhB3('banh_toa', 'b3-banh'), hinhB3('banh_toa', 'b3-banh sau'),
    den ? bonDen(den) : null, chip ? h('span', { class: 'b3-chip', style: { '--mau': chip[2] || 'var(--vang)' } }, h('b', { text: String(chip[0]) }), chip[1] ? h('span', { text: chip[1] }) : null) : null);
}
// Toa của em: cảnh, bốn đèn, tên chặng.
export const toaCuaEm = (kho, tau, t, tuy = {}) => khungToa({
  mau: mauToa(t), cua: cuaSo(kho, tau, t), den: denToa(t), chip: [tau.toa.indexOf(t) + 1, CHANG[t.chang].ten, CHANG[t.chang].nen], ...tuy,
});

export const dauTau = () => h('span', { class: 'b3-dau-tau', 'aria-hidden': 'true' }, h('span', { class: 'b3-khoi' }, [1, 2, 3, 4].map((i) => hinhB3(`khoi_${i}`))),
  hinhB3('dau_tau', 'b3-than'), [0, 1, 2].map((i) => hinhB3(`banh_dau_${i}`, `b3-banh-dau b${i}`)));

// Biển báo giữa toa a và toa b: đổi nơi, đổi lúc. Cùng nơi cùng lúc thì là nút mời em ghép (khi_ghep).
export function bien(a, b, khi_ghep = null) {
  const kieu = bienGiua(a, b);
  if (kieu === 'noi' || kieu === 'luc') return h('span', { class: 'b3-bien', title: kieu === 'noi' ? 'Đổi nơi' : 'Đổi lúc' }, hinhB3(kieu === 'noi' ? 'hoi_o' : 'hoi_khi'));
  if (kieu === 'cung' && khi_ghep) return h('button', { type: 'button', class: 'b3-bien ghep', 'aria-label': 'Cùng nơi, cùng lúc', on: { click: khi_ghep } }, icon('link', { co: 22 }));
  return null;
}

// Sân có trời, làng, ray và cỏ. dat(...): đặt đầu tàu và các toa; chay(bat): cảnh trôi, bánh quay, khói bay; toi(el): đưa một toa vào giữa;
// dao(): đi một lượt từ đầu tàu tới toa cuối.
export function taoSan(lop = '') {
  const doan = h('div', { class: 'b3-doan' });
  const cuon = h('div', { class: 'b3-cuon' }, h('div', { class: 'b3-khung-doan' }, h('i', { class: 'b3-lop ray', 'aria-hidden': 'true' }), doan));
  const el = h('div', { class: `b3-san ${lop}`.trim() }, h('i', { class: 'b3-lop troi', 'aria-hidden': 'true' }), h('i', { class: 'b3-lop lang', 'aria-hidden': 'true' }), cuon, h('i', { class: 'b3-lop co', 'aria-hidden': 'true' }));
  const gon = () => cuon.scrollWidth <= cuon.clientWidth + 4; // cả tàu nằm gọn, không phải cuộn
  const xetGon = () => el.classList.toggle('gon', gon());
  new ResizeObserver(xetGon).observe(cuon);
  return {
    el, doan, cuon, gon,
    dat(...con) {
      const ds = con.flat(2).filter(Boolean);
      el.style.setProperty('--n', String(ds.filter((x) => x.classList.contains('b3-toa')).length));
      doan.replaceChildren(...ds);
      requestAnimationFrame(xetGon);
    },
    chay: (bat) => el.classList.toggle('chay', bat),
    toi(x, muot = true) {
      if (gon()) return;
      const lech = x.getBoundingClientRect().left - cuon.getBoundingClientRect().left + x.offsetWidth / 2 - cuon.clientWidth / 2;
      cuon.scrollBy({ left: lech, behavior: muot && !itChuyenDong() ? 'smooth' : 'auto' });
    },
    // Tàu dài hơn màn: đi chậm một lần từ đầu tàu tới toa cuối cho em thấy đủ các toa. Em chạm vào tàu thì thôi.
    dao() {
      if (itChuyenDong()) return;
      let [truoc, vi_tri, thoi] = [0, 0, false];
      cuon.addEventListener('pointerdown', () => { thoi = true; }, { once: true });
      const buoc = (nay) => {
        if (thoi || !el.isConnected || gon()) return;
        vi_tri += truoc ? (nay - truoc) * TOC_DO_DAO : 0;
        truoc = nay;
        cuon.scrollLeft = vi_tri;
        if (vi_tri < cuon.scrollWidth - cuon.clientWidth) requestAnimationFrame(buoc);
      };
      setTimeout(() => requestAnimationFrame(buoc), 1400);
    },
  };
}

// Nhãn đọc cho người dùng trình đọc màn hình: "Toa 2: Ôi không!, còn thiếu: nơi, lúc".
export function nhanToa(tau, t) {
  const den = denToa(t);
  const thieu = BON_HOI.filter((x) => !den[x.id]).map((x) => dich(x.ten));
  return `${dich(`Toa ${tau.toa.indexOf(t) + 1}`)}: ${dich(CHANG[t.chang].ten)}${thieu.length ? `, ${dich('còn thiếu')}: ${thieu.join(' ')}` : ''}`;
}
