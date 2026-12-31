// Hoạt động 4 (slide trang 14 đến 18): bốn thông tin của một toa, rồi cắt phim "Lì xì hắt xì" thành đoàn tàu năm toa. Xem phim thì bấm "Cắt!"
// đúng lúc sang cảnh mới; xem trên màn hình thầy chia sẻ thì bấm theo lời thầy; máy chưa chiếu được phim thì chạm vào tranh của từng cảnh. Cuối
// cùng: toa 5 giữ một hay tách hai, cách nào cũng được.
import { TAU_MAU, BON_HOI, DOAN_TAU } from '../../noi_dung_b3.js';
import { h, nut } from '../../ui.js';
import { dich, ngonNgu } from '../../dich.js';
import { keu } from '../../am_thanh.js';
import { keuCanh } from '../../tieng_canh.js';
import { cuonToi, lapLanh, xao } from '../../hieu_ung.js';
import { nay, toaRoi } from '../../hieu_ung_b3.js';
import { docTT, luuTT } from '../../buoi3.js';
import { khungB3, loiNhac, nhomChon, hinhB3 } from './khung_b3.js';
import { bonDen, dauTau, khungToa, taoSan } from './tau.js';
import { clap } from './tinh_mat.js';
import { datThe } from './dat_the.js';

const CANH = TAU_MAU.canh;
const SAI_SO = 2; // giây: bấm sớm hoặc muộn chừng này vẫn tính là cắt đúng lúc
const NGHI_CAT = 1500; // ms: xem cùng thầy, mỗi lần chuyển cảnh chỉ nhận một lượt bấm
const HINH_THE = { o: 'o_san_nha', khi: 'l_chieu', ai: 'n_ba', lam: 'v_goi_banh' };
const daCo = (khoa, tat_ca) => {
  const v = docTT('tau-mau')[khoa];
  return Array.isArray(v) ? tat_ca.filter((x) => v.includes(x)) : [];
};
const toaCo = () => daCo('toa_co', CANH.map((_, i) => i + 1));

const toaPhim = (so, lop = '') => {
  const x = CANH[so - 1] || TAU_MAU.toa_6;
  return khungToa({ mau: so, cua: h('span', { class: 'b3-cua' }, hinhB3(x.hinh || 'phim_6', 'b3-canh')), chip: [so, x.noi], lop });
};

// Tàu dài hơn màn điện thoại: hàng số cho em biết tàu có mấy toa, toa đang hiện thì số sáng lên, chạm số thì tới toa ấy. Cả tàu nằm gọn trong màn
// thì hàng số ẩn đi (css). ve(): số toa vừa đổi.
function hangSo(san) {
  const el = h('div', { class: 'b3-hang-so', role: 'group', 'aria-label': 'Các toa của tàu' });
  const cac = () => [...san.doan.querySelectorAll('.b3-toa')];
  const sang = () => {
    const khung = san.cuon.getBoundingClientRect();
    cac().forEach((x, i) => {
      const r = x.getBoundingClientRect();
      el.children[i].classList.toggle('hien', Math.min(r.right, khung.right) - Math.max(r.left, khung.left) > r.width * 0.8);
    });
  };
  const ve = () => {
    el.replaceChildren(...cac().map((_, i) => h('button', { type: 'button', 'aria-label': DOAN_TAU.toa(i + 1), on: { click: () => { keu('cham'); san.toi(cac()[i]); } } }, h('b', { text: String(i + 1) }))));
    requestAnimationFrame(sang);
  };
  san.cuon.addEventListener('scroll', sang, { passive: true });
  ve();
  return { el, ve };
}

export function manTauMau() {
  const k = khungB3('tau-mau');
  const sang = (buoc, them = {}) => {
    luuTT('tau-mau', { buoc, ...them }, { gui: true });
    ve();
  };

  // Bước 1: bốn thẻ vào bốn câu hỏi của toa mẫu.
  const manThe = () => {
    const co = daCo('the', BON_HOI.map((x) => x.id));
    const den = () => Object.fromEntries(co_nay.map((id) => [id, true]));
    let co_nay = co;
    const o_den = h('span', { class: 'b3-mau-den' }, bonDen(den()));
    const o = BON_HOI.map((x) => ({ id: x.id, el: h('button', { type: 'button', class: 'b3-o-hoi' }, hinhB3(x.hinh), h('span', { class: 'b3-o-chu' }, h('b', { text: x.ten }), h('span', { class: 'b3-o-dap', text: co.includes(x.id) ? TAU_MAU.toa[x.id] : '' }))) }));
    const the = xao(BON_HOI).map((x) => h('button', { type: 'button', class: 'b3-the-dat y', dataset: { id: x.id } }, hinhB3(HINH_THE[x.id]), h('span', { text: TAU_MAU.toa[x.id] })));
    const nhac = loiNhac('pai_chi_duong', co.length === 4 ? TAU_MAU.du : TAU_MAU.nhac);
    const tiep = nut(TAU_MAU.sang_phim, { bieu_tuong: 'movie', kieu: co.length === 4 ? 'chinh' : 'phu', lop: `nut-to${co.length === 4 ? ' moi-bam' : ''}`, on: () => sang(2) });
    const goc = h('div', { class: 'b3-ban-mau' }, h('div', { class: 'b3-toa-mau' }, h('span', { class: 'b3-cua' }, hinhB3('mau_toa', 'b3-canh')), hinhB3('toa_mau', 'b3-than'), o_den), h('div', { class: 'b3-hang-hoi' }, o.map((x) => x.el)), h('div', { class: 'b3-khay y' }, the));
    datThe({
      goc, o, the, co,
      khiDung: (el, id, moi) => {
        co_nay = moi;
        luuTT('tau-mau', { the: moi });
        el.querySelector('.b3-o-dap').replaceChildren(h('span', { text: TAU_MAU.toa[id] }));
        el.classList.add('xong');
        o_den.replaceChildren(bonDen(den()));
        keu('dung');
        nhac.hien('pai_chi_duong', TAU_MAU.dung[moi.length - 1], 'dung');
      },
      khiSai: () => nhac.hien('mai_gai_dau', TAU_MAU.sai),
      khiDu: () => {
        nhac.hien('pai_bat_nhay', TAU_MAU.du, 'dung');
        keuCanh('cach');
        lapLanh(goc.firstChild, 12);
        tiep.classList.replace('nut-phu', 'nut-chinh');
        tiep.classList.add('moi-bam');
        cuonToi(tiep);
      },
    });
    o.forEach((x) => x.el.classList.toggle('xong', co.includes(x.id)));
    k.ve(goc, h('div', { class: 'n2-duoi' }, nhac.el, h('div', { class: 'hang-nut' }, tiep)));
  };

  // Bước 2: phim và đoàn tàu năm toa. themToa(so): toa rơi xuống đúng chỗ của nó.
  const manPhim = () => {
    let co = toaCo();
    const san = taoSan('mau');
    const nhac = co.length === CANH.length ? loiNhac('pai_bat_nhay', TAU_MAU.du_toa) : loiNhac('pai_clap', TAU_MAU.phim_moi);
    const cho = CANH.map((x, i) => (co.includes(i + 1) ? toaPhim(i + 1) : h('span', { class: 'b3-toa cho' }, h('b', { text: String(i + 1) }))));
    san.dat(dauTau(), cho);
    const hang_so = hangSo(san);
    const the = CANH.map((x, i) => h('button', { type: 'button', class: 'b3-the-canh', disabled: co.includes(i + 1), on: { click: () => themToa(i + 1) } }, hinhB3(x.hinh), h('b', { text: x.noi }), h('span', { text: x.viec })));
    const dem = h('div', { class: 'b3-dem-canh', hidden: co.length < CANH.length }, h('h2', { class: 'n2-cau-to', text: TAU_MAU.dem }), nhomChon({ nhan: TAU_MAU.dem, ds: [4, 5, 6].map((n) => ({ id: String(n), ten: String(n) })), chon: '', lop: 'n2-ba b3-ba-so', khi_doi: (id) => {
      if (id === '5') {
        keu('dung');
        nhac.hien('pai_bat_nhay', TAU_MAU.dem_dung, 'dung');
        setTimeout(() => { if (san.el.isConnected) sang(3); }, 1300);
        return;
      }
      nhac.hien('mai_gai_dau', TAU_MAU.dem_lai);
      cho.forEach((x, i) => setTimeout(() => { nay(x); keu('cham'); }, i * 420));
    } }).el);
    const themToa = (so) => {
      if (co.includes(so)) return false;
      co = [...co, so].sort();
      luuTT('tau-mau', { toa_co: co, toa: co.length }, { gui: true });
      the[so - 1].disabled = true;
      const moi = toaPhim(so);
      cho[so - 1].replaceWith(moi);
      cho[so - 1] = moi;
      san.toi(moi);
      toaRoi(moi).then(() => keuCanh('cach'));
      if (co.length === CANH.length) {
        nhac.hien('pai_bat_nhay', TAU_MAU.du_toa, 'dung');
        dem.hidden = false;
        o_tranh.hidden = true;
        xetChieu();
        cuonToi(dem);
      }
      return true;
    };
    const o_tranh = h('section', { class: 'b3-theo-tranh', hidden: co.length === CANH.length }, h('h2', { text: TAU_MAU.theo_tranh }), h('div', { class: 'b3-dai b3-nam-tranh' }, the));
    const o_phim = h('div', { class: 'b3-rap-nho', hidden: true });
    const chieu = nut(TAU_MAU.chieu, { bieu_tuong: 'player_play', kieu: 'chinh', lop: 'nut-to moi-bam', on: () => moPhimTet() });
    const cung_thay = nut(TAU_MAU.cung_thay, { bieu_tuong: 'users', lop: 'nut-to', on: () => moCungThay() });
    const hang_nut = h('div', { class: 'hang-nut' }, cung_thay, chieu);
    // Đủ năm toa thì việc chính là đếm toa, nút chiếu phim chỉ còn để xem lại.
    const xetChieu = () => {
      if (co.length < CANH.length) return;
      cung_thay.hidden = true;
      chieu.classList.replace('nut-chinh', 'nut-phu');
      chieu.classList.remove('moi-bam');
      chieu.querySelector('span').textContent = dich(TAU_MAU.xem_lai);
    };
    xetChieu();

    const nutCat = (khi_cat) => {
      const cl = clap('to');
      return h('button', { type: 'button', class: 'b3-lenh cat', on: { click: () => { cl.sap(); khi_cat(); } } }, cl.el, h('span', { text: TAU_MAU.cat }));
    };
    const dongO = () => {
      o_phim.replaceChildren();
      o_phim.hidden = true;
      hang_nut.hidden = false;
    };
    // Phim chiếu ở máy của thầy: hình và tiếng tới máy em trễ vài giây, nên em bấm theo lời thầy, tranh từng cảnh vẫn nằm bên dưới.
    const moCungThay = () => {
      const cat = nutCat(() => {
        cat.disabled = true;
        setTimeout(() => { cat.disabled = false; }, NGHI_CAT);
        themToa(CANH.findIndex((_, i) => !co.includes(i + 1)) + 1);
        if (co.length === CANH.length) dongO();
      });
      if (!co.includes(1)) themToa(1);
      o_phim.hidden = false;
      o_phim.replaceChildren(h('div', { class: 'b3-cung-thay' }, cat, nut(TAU_MAU.thoi_theo, { bieu_tuong: 'x', on: dongO })));
      hang_nut.hidden = true;
      nhac.hien('pai_clap', TAU_MAU.theo_thay);
      cuonToi(o_phim);
    };
    const moPhimTet = () => {
      const phim = h('video', { class: 'b3-phim', src: `phim/li_xi_${ngonNgu()}.mp4`, playsInline: true, preload: 'auto', controls: true });
      phim.setAttribute('controlslist', 'nodownload noplaybackrate');
      phim.disablePictureInPicture = true;
      const thoi = (loi) => {
        clearTimeout(hen);
        phim.pause();
        dongO();
        if (co.length < CANH.length) nhac.hien(loi ? 'mai_gai_dau' : 'pai_chi_duong', loi || TAU_MAU.con);
      };
      const hen = setTimeout(() => { if (!phim.currentTime) thoi(TAU_MAU.loi_phim); }, 9000);
      phim.addEventListener('playing', () => { if (!co.includes(1)) themToa(1); }, { once: true });
      phim.addEventListener('error', () => thoi(TAU_MAU.loi_phim));
      phim.addEventListener('ended', () => thoi(''));
      const cat = nutCat(() => {
        const t = phim.currentTime;
        const so = CANH.findIndex((x, i) => i > 0 && Math.abs(t - x.tu) <= SAI_SO) + 1;
        if (so && themToa(so)) nhac.hien('pai_clap', TAU_MAU.bat, 'dung');
        else if (!so) nhac.hien('mai_dap_dau', TAU_MAU.chua_doi);
      });
      o_phim.hidden = false;
      o_phim.replaceChildren(h('div', { class: 'b3-khung-video' }, phim), h('div', { class: 'b3-ben-phim' }, cat, nut(TAU_MAU.dong_phim, { bieu_tuong: 'x', on: () => thoi('') })));
      hang_nut.hidden = true;
      nhac.hien('pai_clap', TAU_MAU.phim_moi);
      phim.play().catch(() => {}); // Safari chỉ cho phim có tiếng tự chạy khi lệnh phát nằm ngay trong lúc bấm
      cuonToi(o_phim);
    };
    k.don.add(() => o_phim.querySelector('video')?.pause());
    k.ve(san.el, hang_so.el, o_phim, o_tranh, dem, h('div', { class: 'n2-duoi' }, nhac.el, hang_nut));
  };

  // Bước 3: toa 5 giữ một hay tách hai.
  const manTach = () => {
    const { tach } = docTT('tau-mau');
    const san = taoSan('mau');
    const nam = CANH.map((_, i) => toaPhim(i + 1, i === 4 ? 'dang-chon' : ''));
    const sau = toaPhim(6);
    san.dat(dauTau(), nam, tach === 'tach' ? sau : null);
    const hang_so = hangSo(san);
    const nhac = loiNhac('pai_gai_dau', tach ? TAU_MAU.tach_chot : TAU_MAU.tach_nhac);
    const tiep = nut(TAU_MAU.lap_xong, { bieu_tuong: 'check', kieu: 'chinh', lop: 'nut-to', on: () => sang(4) });
    tiep.disabled = !tach;
    const nhom = nhomChon({ nhan: TAU_MAU.tach_hoi, ds: TAU_MAU.tach.map((x) => ({ id: x.id, ten: x.ten, hinh: x.id === 'giu' ? 'phim_5' : 'phim_6' })), chon: tach, lop: 'n2-hai b3-tach', khi_doi: (id) => {
      luuTT('tau-mau', { tach: id }, { gui: true });
      if (id === 'tach' && !sau.isConnected) {
        san.dat(dauTau(), nam, sau);
        san.toi(sau);
        toaRoi(sau).then(() => keuCanh('cach'));
      } else if (id === 'giu') sau.remove();
      hang_so.ve();
      nhac.hien('mai_dap_dau', [TAU_MAU.tach.find((x) => x.id === id).vi, TAU_MAU.tach_chot], 'dung');
      tiep.disabled = false;
      tiep.classList.add('moi-bam');
      cuonToi(tiep);
    } });
    k.ve(san.el, hang_so.el, h('h2', { class: 'n2-cau-to', text: TAU_MAU.tach_hoi }), nhom.el, h('div', { class: 'n2-duoi' }, nhac.el, h('div', { class: 'hang-nut' }, tiep)));
    san.toi(nam[4], false);
  };

  const ket = () => {
    const san = taoSan('mau');
    san.dat(dauTau(), CANH.map((_, i) => toaPhim(i + 1)), docTT('tau-mau').tach === 'tach' ? toaPhim(6) : null);
    san.chay(true);
    san.dao();
    k.xong({ tieu_de: TAU_MAU.xong, noi_dung: san.el, xem_lai: () => sang(1, { the: [], toa_co: [], toa: 0, tach: '' }) });
  };

  const ve = () => {
    const { buoc } = docTT('tau-mau');
    if (buoc === 4) ket();
    else if (buoc === 3) manTach();
    else if (buoc === 2) manPhim();
    else manThe();
  };
  ve();
  return k;
}
