// Bước 3 của Bối cảnh: ảnh AI vẽ theo lời của chính em nằm trong bao lì xì. Em kéo ngang mép bao để xé (hoặc bấm nút), ảnh bật ra; em chọn
// Giữ, Đổi hay Đừng rồi dùng ảnh mới, giữ bản phác, hoặc nhờ thầy tạo lại. Ảnh chưa tới thì em tập kể, đi tiếp lúc nào cũng được.
import { BOI_CANH } from '../../noi_dung_b3.js';
import { coAnh, xoaAnh } from '../../db.js';
import { h, nut, thongBao, xacNhan } from '../../ui.js';
import { cuaEm, dich } from '../../dich.js';
import { keu } from '../../am_thanh.js';
import { keuCanh } from '../../tieng_canh.js';
import { chuyenDong, cuonToi } from '../../hieu_ung.js';
import { phaoTet } from '../../hieu_ung_b3.js';
import { lucAnh } from '../../nop_ket_qua.js';
import { KHOA_ANH_AI, KHOA_PHAC, coAnhAI, dieuDaTa, docTau, docTT, lucAnhAI, luuTT, toaKhoanh, treoTranh } from '../../buoi3.js';
import { dongGui, hinhB3, loiNhac, nhomChon, oViet } from './khung_b3.js';
import { capTranh } from './soi_tranh.js';
import { tapKe } from './tap_ke.js';

const DAI_O = 120; // chữ: đủ cho mọi thẻ chạm nhanh của một ô

const anhKho = (kho, khoa, lop = '') => {
  const anh = h('img', { alt: '', class: lop });
  kho.napAnhNho(anh, khoa);
  return anh;
};

// Bao lì xì: kéo ngang qua mép bao thì bao rách dần. khi_mo(): bao đã mở.
function baoLiXi(khi_mo) {
  const anh = hinhB3('bao_1', 'b3-bao-hinh');
  const el = h('div', { class: 'b3-bao' }, h('i', { class: 'b3-toa-sang' }), anh);
  let da_mo = false;
  let da_rach = false;
  const mo = () => {
    if (da_mo) return;
    da_mo = true;
    if (!da_rach) keuCanh('xe');
    anh.src = 'img/b3n/bao_3.webp';
    el.classList.add('mo');
    keuCanh('leng_keng');
    chuyenDong(anh, [{ transform: 'scale(1)' }, { transform: 'scale(1.14) rotate(-2deg)' }, { transform: 'scale(1.05)' }], 420).then(khi_mo);
  };
  el.addEventListener('pointerdown', (e) => {
    const rong = el.offsetWidth * 0.55;
    const di = (ev) => {
      const p = Math.abs(ev.clientX - e.clientX) / rong;
      if (p > 0.16 && !da_rach) {
        da_rach = true;
        anh.src = 'img/b3n/bao_2.webp';
        keuCanh('xe');
      }
      if (p >= 1) { thoi(); mo(); }
    };
    const thoi = () => {
      window.removeEventListener('pointermove', di);
      ['pointerup', 'pointercancel'].forEach((x) => window.removeEventListener(x, thoi));
    };
    window.addEventListener('pointermove', di);
    ['pointerup', 'pointercancel'].forEach((x) => window.addEventListener(x, thoi));
  });
  return { el, mo };
}

// Bản phác của em (nếu có trong máy) đứng cạnh ảnh AI vẽ.
const haiTranh = (kho) => capTranh([coAnh(KHOA_PHAC) && [anhKho(kho, KHOA_PHAC), BOI_CANH.phac_em], [anhKho(kho, KHOA_ANH_AI), BOI_CANH.anh_ai]].filter(Boolean));

// Lời em xét ảnh đang có trong máy; lời xét ảnh trước không tính cho ảnh này.
const daXet = () => { const { xet } = docTT('boi-canh'); return xet?.luc === lucAnhAI() ? xet : {}; };
const ghiXet = (moi, gui = false) => luuTT('boi-canh', { xet: { ...daXet(), luc: lucAnhAI(), ...moi } }, { gui });

// Ba thẻ Giữ, Đổi, Đừng. Chưa chọn thẻ nào thì nút dung_moi (Dùng ảnh mới) còn mờ và lời nhắc bảo em chọn trước.
function baThe(dung_moi, chon, khi_doi) {
  const nhac = loiNhac('pai_gai_dau', chon ? BOI_CANH.quyet : BOI_CANH.chon_truoc);
  const sanSang = (id) => { dung_moi.disabled = !id; dung_moi.classList.toggle('moi-bam', !!id); };
  sanSang(chon);
  const { el } = nhomChon({ nhan: BOI_CANH.chon, ds: BOI_CANH.ba.map((x) => ({ id: x.id, ten: x.ten, hinh: `b2n/tay_${x.id}` })), chon, lop: 'n2-ba b3-ba-tay', khi_doi: (id) => {
    sanSang(id);
    nhac.hien('pai_gai_dau', BOI_CANH.quyet);
    khi_doi(id);
  } });
  return { el, nhac };
}

// Ô viết có thẻ chạm nhanh (the: chữ của từng thẻ): chạm thì chữ vào ô, chạm lần nữa thì chữ ra khỏi ô. Em gõ tay cũng được, để trống cũng được.
function oCoThe({ nhan, goi_y, the, gia_tri = '', khi_go }) {
  const trongO = () => o.value.split(',').map((x) => x.trim()).filter(Boolean);
  const doi = () => {
    cac.forEach((x, i) => x.setAttribute('aria-pressed', String(trongO().includes(the[i]))));
    khi_go(o.value);
  };
  const o = oViet({ nhan, goi_y, ngan: true, dai: DAI_O, gia_tri, khi_go: () => doi() });
  const cac = the.map((chu) => h('button', { type: 'button', class: 'n2-chon', 'aria-pressed': String(trongO().includes(chu)), on: { click: () => {
    const co = trongO();
    o.value = (co.includes(chu) ? co.filter((x) => x !== chu) : [...co, chu]).join(', ');
    keu('lat');
    doi();
  } } }, h('span', {}, cuaEm(chu))));
  return h('div', { class: 'b3-o-the' }, o, h('div', { class: 'b3-the-nhanh', role: 'group', 'aria-label': nhan }, cac));
}

// Thầy gửi nhầm ảnh của bạn khác: xoá khỏi máy ngay, toa về bản phác, Sổ lớp thấy lời nhờ gửi lại. khi_xoa(): đi tiếp từ màn đang mở.
function nutNham(khi_xoa) {
  const luc = lucAnhAI();
  return nut(BOI_CANH.nham, { bieu_tuong: 'alert_triangle', lop: 'b3-nham', on: async () => {
    await xoaAnh(KHOA_ANH_AI);
    const { treo } = docTT('boi-canh');
    luuTT('boi-canh', { xet: { luc, lai: luc, nham: true }, treo: treo?.nguon === 'ai' ? (coAnh(KHOA_PHAC) ? { ...treo, nguon: 'phac' } : null) : treo }, { gui: true });
    thongBao(BOI_CANH.nham_da, { ms: 4500 });
    khi_xoa();
  } });
}

// Ảnh tới lúc em đã cầm vé: em chọn Giữ, Đổi hay Đừng, rồi chọn tranh cho toa ngay tại đó và đi tiếp (khi_chon).
export function chonTranh(k, kho, khi_chon) {
  const tau = docTau();
  let y = '';
  const nutChon = (nguon, chu, tuy) => nut(chu, { ...tuy, lop: 'nut-to', on: () => { if (y) ghiXet({ id: y }); treoTranh(nguon); keu('mo'); khi_chon(); } });
  const dung_moi = nutChon('ai', BOI_CANH.dung_moi, { bieu_tuong: 'photo', kieu: 'chinh' });
  const ba = baThe(dung_moi, '', (id) => { y = id; });
  k.ve(h('h2', { class: 'n2-cau-to', text: BOI_CANH.chon_tranh(tau.toa.indexOf(toaKhoanh(tau)) + 1) }), haiTranh(kho), nutNham(khi_chon), ba.el,
    h('div', { class: 'n2-duoi' }, ba.nhac.el, h('div', { class: 'hang-nut' }, nutChon('phac', BOI_CANH.giu_phac, { bieu_tuong: 'pencil' }), dung_moi)));
}

// Bản phác tới máy chủ sau lời mô tả một nhịp: tới rồi mới báo thầy đã nhận cả hai.
const cauGui = () => (lucAnh(KHOA_PHAC) > 1 ? { ...BOI_CANH.gui_tt, nhan: BOI_CANH.nhan_ca_phac } : BOI_CANH.gui_tt);

// di: { ket(): xong hoạt động, moTa(): quay lại lời mô tả, thoiAI(): gia đình không dùng AI nữa }.
export function manBao(k, kho, di) {
  // Ảnh chưa tới.
  const manCho = () => {
    const { gui, treo } = docTT('boi-canh');
    const tiep = nut(BOI_CANH.de_sau, { bieu_tuong: 'chevron_right', kieu: 'chinh', lop: 'nut-to', on: di.ket });
    if (!gui) {
      k.ve(k.buoc(), h('div', { class: 'n2-duoi' }, loiNhac('mai_gai_dau', BOI_CANH.cho_gui).el, h('div', { class: 'hang-nut' }, nut(BOI_CANH.ve_mo_ta, { bieu_tuong: 'pencil', lop: 'nut-to', on: di.moTa }), tiep)));
      return;
    }
    const thoi_ai = nut(BOI_CANH.thoi_ai, { bieu_tuong: 'user', lop: 'nut-to', on: async () => {
      if (await xacNhan({ tieu_de: BOI_CANH.thoi_ai_hoi, loi: BOI_CANH.thoi_ai_loi, dong_y: BOI_CANH.thoi_ai, thoi: BOI_CANH.van_cho }) && tiep.isConnected) di.thoiAI();
    } });
    k.ve(k.buoc(), h('section', { class: 'b3-cho-anh', role: 'status' }, h('span', { class: 'b3-lo', 'aria-hidden': 'true' }, hinhB3('lo_1'), hinhB3('lo_2')), hinhB3('pai_xuc', 'b3-pai-xuc'),
      h('p', {}, h('b', { text: BOI_CANH.cho }), treo?.nguon === 'phac' ? h('span', { text: BOI_CANH.dung_phac }) : null)),
      dongGui('boi-canh', { cau: cauGui }), tapKe(kho), h('div', { class: 'n2-duoi' }, loiNhac('mai_dong_ho', docTT('boi-canh').xet?.nham ? BOI_CANH.nham_da : BOI_CANH.cho_loi).el, h('div', { class: 'hang-nut' }, thoi_ai, tiep)));
  };

  const manMo = () => {
    const nhac = loiNhac('hai_ban_ngo', [BOI_CANH.toi, BOI_CANH.xe]);
    const bao = baoLiXi(() => {
      luuTT('boi-canh', { mo_bao: lucAnhAI() }, { gui: true });
      const anh = anhKho(kho, KHOA_ANH_AI, 'b3-anh-bat');
      bao.el.append(anh);
      phaoTet(36);
      keu('xong');
      chuyenDong(anh, [{ transform: 'translate(-50%, 0) scale(.2)', opacity: 0 }, { transform: 'translate(-50%, -62%) scale(.7)', opacity: 1, offset: 0.45 }, { transform: 'translate(-50%, -50%) scale(1)', opacity: 1 }], 900).then(() => setTimeout(() => { if (bao.el.isConnected) manXet(); }, 900));
    });
    k.ve(k.buoc(), bao.el, h('div', { class: 'n2-duoi' }, nhac.el, h('div', { class: 'hang-nut' }, nut(BOI_CANH.xe_nut, { bieu_tuong: 'star', kieu: 'chinh', lop: 'nut-to moi-bam', on: bao.mo }))));
  };

  const manXet = () => {
    const luc = lucAnhAI();
    const cu = daXet();
    const o = h('div', { class: 'b3-xet-o', hidden: !cu.id }, oCoThe({ nhan: BOI_CANH.chon_goi, goi_y: BOI_CANH.chon_goi, the: dieuDaTa(docTau()), gia_tri: cu.y, khi_go: (y) => ghiXet({ y }) }),
      oCoThe({ nhan: BOI_CANH.vi_sao, goi_y: BOI_CANH.vi_sao_goi, the: BOI_CANH.vi_san.map((x) => dich(x)), gia_tri: cu.vi, khi_go: (vi) => ghiXet({ vi }) }));
    const treo = nut(BOI_CANH.dung_moi, { bieu_tuong: 'photo', kieu: 'chinh', lop: 'nut-to', on: () => {
      treoTranh('ai');
      thongBao(BOI_CANH.da_treo, { ms: 2600 });
      di.ket();
    } });
    const giu_phac = nut(BOI_CANH.giu_phac, { bieu_tuong: 'pencil', lop: 'nut-to', on: () => { treoTranh('phac'); di.ket(); } });
    const lai = nut(BOI_CANH.nho_lai, { bieu_tuong: 'repeat', lop: 'nut-to', on: () => {
      ghiXet({ lai: luc }, true);
      thongBao(BOI_CANH.da_nho, { ms: 2600 });
      di.ket();
    } });
    // 2. Giữ thì nút chính là dùng ảnh mới; Đổi, Đừng thì nút chính là nhờ thầy tạo lại, ảnh đang có vẫn dùng tạm được.
    const hang = h('div', { class: 'hang-nut' });
    const xepNut = (id) => {
      const xin = !!id && id !== 'giu';
      for (const [x, chinh] of [[lai, xin], [treo, !xin]]) {
        x.classList.toggle('nut-chinh', chinh);
        x.classList.toggle('nut-phu', !chinh);
        x.classList.toggle('moi-bam', chinh && !!id);
      }
      hang.replaceChildren(...(xin ? [treo, giu_phac, lai] : [giu_phac, treo]));
    };
    const ba = baThe(treo, cu.id, (id) => { ghiXet({ id }); xepNut(id); o.hidden = false; cuonToi(o); });
    xepNut(cu.id);
    k.ve(k.buoc(), h('h2', { class: 'n2-cau-to', text: BOI_CANH.chon }), haiTranh(kho), nutNham(manCho), ba.el, o, h('div', { class: 'n2-duoi' }, ba.nhac.el, hang));
  };

  if (!coAnhAI()) manCho();
  else if (docTT('boi-canh').mo_bao === lucAnhAI()) manXet();
  else manMo();
}
