// Hoạt động 7 (slide trang 19): em chọn một khung để thầy nhờ AI làm phim thử, đoán chỗ AI dễ làm sai, và trong lúc chờ
// thì chiếu phim ghép từ bốn khung tranh của mình. Thầy làm xong phim thử thì em xem lại được ngay trên máy của mình.
import { PHIM_THU, PHIM_NHA } from '../../noi_dung_b2.js';
import { lay, phienAnh } from '../../db.js';
import { PHAN } from '../../content.js';
import { h, nut, moLopPhu } from '../../ui.js';
import { ngonNgu } from '../../dich.js';
import { moPhim } from '../../film.js';
import { keuCanh } from '../../tieng_canh.js';
import { lapLanh, cuonToi } from '../../hieu_ung.js';
import { caiDatNop, guiPhim, phimThu, hoiBuoiMo, suKienNop } from '../../nop_ket_qua.js';
import { dongGui } from '../../gui_phim.js';
import { theoDoiDen } from '../../mo_buoi.js';
import { CHANG_4, KHOA_KHUNG, LOP, soKhung, docTT, luuTT } from '../../buoi2.js';
import { khungB2, loiNhac, nhomChon, hinhB2, khoAnh } from './khung_b2.js';
import { bonKhung } from './khung_tranh.js';

const tenEm = () => lay('ho_so')?.biet_danh || 'Em';
// Em lưu phim về máy thì phim cũng gửi cho thầy. Tên, tranh, câu và ngôn ngữ như cũ thì vẫn là phim cũ, thầy đã nhận thì không gửi lại.
function guiPhim4Khung(tep, chuyen) {
  const luot = guiPhim(tep, JSON.stringify([ngonNgu(), tenEm(), chuyen.KHOA_KHUNG.map(phienAnh), CHANG_4.map(chuyen.cauCua)]), chuyen.o_nha ? 'phim-nha' : '4-khung');
  return luot && dongGui(luot, PHIM_THU.gui);
}

// Chiếu phim 4 khung của chuyện ở lớp hoặc ở nhà: ban_ghi là bốn ảnh đã nạp sẵn, để bấm là chạy ngay (tiếng phải bật trong lúc bấm).
export const chieuPhim4Khung = (ban_ghi, { chuyen = LOP, ke = false, khi_thoat, cho } = {}) => moPhim({
  biet_danh: tenEm(), ke, khi_thoat, cho, khi_ghi: (tep) => guiPhim4Khung(tep, chuyen), ...(chuyen.o_nha && PHIM_NHA.tep),
  khung: CHANG_4.map((p, i) => ({ ...PHAN[p], anh: ban_ghi[i]?.blob, noi: '', cau: chuyen.cauCua(p), hoi_hop: i === 1 })),
});

// Phim thử thầy đã thêm mà em chưa xem (phim_da_xem: luc của phim em xem gần nhất).
function chuaXemThu() {
  const p = phimThu();
  return !!p && p.luc !== docTT('phim-thu').phim_da_xem;
}

// Chiếu phim thử; em thoát ra thì gọi khi_xem. Em xem được nửa phim, hoặc máy không chiếu được phim, thì tính là đã xem.
// Địa chỉ phim đổi mỗi ngày nên chiếu không được thì hỏi lại máy chủ một lần.
function xemPhimThu(khi_xem) {
  const { url, luc } = phimThu();
  const lp = moLopPhu('phim', { nhan: PHIM_THU.xem_thu });
  const phim = h('video', { class: 'ph-video', controls: true, autoplay: true, playsInline: true, src: url });
  const loi = h('p', { class: 'ph-thong-tin', role: 'status' });
  let da_xem = false;
  phim.addEventListener('timeupdate', () => { if (phim.ended || phim.currentTime >= phim.duration / 2) da_xem = true; });
  const xemLai = () => {
    phim.currentTime = 0;
    phim.play().catch(() => {});
  };
  const thoat = () => {
    lp.dong();
    if (da_xem || phim.error) luuTT('phim-thu', { phim_da_xem: luc });
    khi_xem();
  };
  let da_hoi = false;
  phim.addEventListener('error', async () => {
    if (!da_hoi) {
      da_hoi = true;
      await hoiBuoiMo();
      if (phimThu()) {
        phim.src = phimThu().url;
        return;
      }
    }
    loi.replaceChildren(h('span', { text: PHIM_THU.loi_thu }));
  });
  lp.el.append(h('div', { class: 'ph-man' }, phim), loi, h('div', { class: 'ph-nut' }, nut('Xem từ đầu', { bieu_tuong: 'repeat', on: xemLai }), nut('Thoát', { bieu_tuong: 'x', on: thoat })));
  phim.play().catch(() => {}); // Safari chỉ cho phim có tiếng tự chạy khi lệnh phát nằm ngay trong lúc bấm
}

// Nút xem phim thử của một màn: hỏi máy chủ khi màn còn mở, có phim thì mới hiện. khi_doi(co, vua_toi): gọi lúc mở màn và mỗi khi thầy
// thêm, đổi hay bỏ phim; vua_toi: một phim em chưa có vừa tới.
export function nutPhimThu(k, { khi_doi, khi_xem = () => {} }) {
  const el = nut(PHIM_THU.xem_thu, { bieu_tuong: 'player_play', lop: 'nut-to', on: () => {
    el.classList.remove('moi-bam');
    xemPhimThu(() => { datChu(); khi_xem(); });
  } });
  // Em đã xem một phim rồi mà thầy đổi phim khác thì nút ghi rõ là phim mới.
  const datChu = () => el.replaceChildren(...nut(chuaXemThu() && docTT('phim-thu').phim_da_xem ? PHIM_THU.xem_moi : PHIM_THU.xem_thu, { bieu_tuong: 'player_play' }).childNodes);
  let luc;
  const doi = (e) => {
    const p = phimThu();
    const vua_toi = !!e && !!p && p.luc !== luc;
    luc = p?.luc;
    el.hidden = !p;
    datChu();
    khi_doi(!!p, vua_toi);
    if (!vua_toi || !el.isConnected) return;
    el.classList.add('moi-bam');
    if (document.querySelector('.lop-phu.phim')) return; // em đang xem hoặc đang lưu phim 4 khung: tiếng kêu sẽ lẫn vào phim
    keuCanh('vui');
    lapLanh(el, 9);
  };
  suKienNop.addEventListener('phim', doi);
  k.don.add(() => suKienNop.removeEventListener('phim', doi));
  k.don.add(theoDoiDen());
  doi();
  return el;
}

const thanhChinh = (el, chinh) => {
  el.classList.toggle('nut-chinh', chinh);
  el.classList.toggle('nut-phu', !chinh);
};

export function manPhimThu() {
  const k = khungB2('phim-thu');
  const kho = khoAnh(k);
  const luu = (moi, gui) => luuTT('phim-thu', moi, { gui });
  const ban_ghi = [];
  const loi_thu = h('p', { class: 'n2-loi-giua' });
  let man_chon = null; // { theoPhim, daXem } của màn chọn khung đang mở
  const nut_thu = nutPhimThu(k, {
    khi_doi(co, vua_toi) {
      loi_thu.replaceChildren(h('span', { text: co ? PHIM_THU.co_thu : PHIM_THU.thu_dau }));
      if (man_chon) man_chon.theoPhim(co, vua_toi);
      else if (vua_toi) cuonToi(nut_thu); // em làm xong sớm: đưa nút xem phim mới vào tầm mắt
    },
    khi_xem: () => man_chon?.daXem(),
  });
  const nap_xong = Promise.all(KHOA_KHUNG.map((khoa, i) => kho.napAnhNho(h('img'), khoa).then((x) => { ban_ghi[i] = x; })));

  const chuaTranh = () => [h('section', { class: 'the n2-trong-tranh' }, hinhB2('but_ve'), h('p', { text: PHIM_THU.chua_tranh }), h('a', { class: 'nut nut-chinh nut-to', href: '#/b2/khung' }, PHIM_THU.toi_khung))];

  const chon = () => {
    const tt = docTT('phim-thu');
    const loiKhung = () => (docTT('phim-thu').khung ? loiThay(docTT('phim-thu').khung) : PHIM_THU.chon_nhac);
    const nhac = loiNhac('pai_chi', loiKhung());
    const loi_cho = h('h3', { text: PHIM_THU.cho });
    const sau = h('div', { class: 'n2-sau-chon', hidden: !tt.khung });
    const khung = bonKhung(kho, { chon: tt.khung, khi_chon: (so, ds) => {
      luu({ khung: so }, true);
      ds.forEach((x, i) => x.setAttribute('aria-pressed', String(i === so - 1)));
      lapLanh(ds[so - 1], 9);
      nhac.hien('pai_nhay', loiThay(so), 'dung');
      sau.hidden = false;
      cuonToi(sau);
    } });
    const xong = nut(PHIM_THU.xong, { bieu_tuong: 'check', kieu: 'chinh', lop: 'nut-to', on: () => { luu({ xem: true, buoc: 'xong' }, true); ve(); } });
    xong.hidden = !tt.xem;
    const daXem = () => {
      luu({ xem: true });
      if (!k.el.isConnected) return;
      xong.hidden = false;
      toNutChinh();
      const ke_tiep = chuaXemThu() ? nut_thu : xong;
      ke_tiep.classList.add('moi-bam');
      cuonToi(ke_tiep);
    };
    const nut_chieu = [nut(PHIM_THU.chieu, { bieu_tuong: 'player_play', lop: 'nut-to', on: () => chieuPhim4Khung(ban_ghi, { khi_thoat: daXem }) }),
      nut(PHIM_THU.ke, { bieu_tuong: 'microphone', kieu: 'phu', lop: 'nut-to', on: () => chieuPhim4Khung(ban_ghi, { ke: true, khi_thoat: daXem }) })];
    nut_chieu.forEach((x) => { x.disabled = true; });
    nap_xong.then(() => nut_chieu.forEach((x) => { x.disabled = false; })); // đủ tranh rồi mới chiếu
    // Mỗi lúc một nút cam: phim thử em chưa xem, rồi nút xong, rồi phim 4 khung.
    const toNutChinh = () => {
      const thu = chuaXemThu();
      thanhChinh(nut_thu, thu);
      thanhChinh(xong, !thu);
      thanhChinh(nut_chieu[0], !thu && !docTT('phim-thu').xem);
    };
    const theoPhim = (co, vua_toi) => {
      loi_cho.hidden = co;
      toNutChinh();
      if (chuaXemThu()) nhac.hien('pai_nhay', PHIM_THU.co_thu, 'dung');
      else nhac.hien('pai_chi', loiKhung());
      if (co) sau.hidden = false;
      if (vua_toi) cuonToi(nut_thu);
    };
    man_chon = { theoPhim, daXem };
    theoPhim(!!phimThu(), false);
    sau.append(
      h('section', { class: 'the n2-doan-ai' }, h('h3', { text: PHIM_THU.doan_hoi }), nhomChon({ nhan: PHIM_THU.doan_hoi, ds: PHIM_THU.doan, chon: tt.doan, nhieu: true, lop: 'n2-hai', khi_doi: (ds) => luu({ doan: ds }, true) }).el),
      h('section', { class: 'the n2-chieu-4' }, hinhB2('ht_8', 'n2-chieu-hinh'), h('div', {}, loi_cho, h('div', { class: 'hang-nut' }, nut_thu, nut_chieu))));
    return [h('h2', { class: 'n2-cau-to', text: PHIM_THU.chon }), khung, sau, h('div', { class: 'n2-duoi' }, nhac.el, xong)];
  };
  const loiThay = (so) => (caiDatNop() ? PHIM_THU.bao_thay(so) : PHIM_THU.chi_thay(so));

  const ve = () => {
    man_chon = null;
    if (docTT('phim-thu').buoc === 'xong') {
      thanhChinh(nut_thu, false); // nút cam của màn xong là đi tiếp
      k.xong({ tieu_de: PHIM_THU.xong_ten, noi_dung: [bonKhung(kho, { chon: docTT('phim-thu').khung }), h('div', { class: 'hang-nut' }, nut_thu, nut(PHIM_THU.chieu, { bieu_tuong: 'player_play', kieu: 'phu', lop: 'nut-to', on: () => chieuPhim4Khung(ban_ghi) })), loi_thu],
        xem_lai: () => { luu({ buoc: 'chon' }); ve(); } });
    } else k.ve(soKhung() ? chon() : chuaTranh());
  };
  ve();
  return k;
}
