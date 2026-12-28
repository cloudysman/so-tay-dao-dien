// Khung chung của chín hoạt động buổi 2: nền tranh, đầu trang, thanh hành trang (màn đứng: ở chân màn; màn ngang: trên đầu
// trang), ô lời nhắc có Pai hoặc Mai, và màn nhận món mới khi làm xong.
import { HOAT_DONG_B2, HANH_TRANG, CHUNG } from '../../noi_dung_b2.js';
import { lay, datNgay, layAnh, datAnh, coAnh } from '../../db.js';
import { h, icon, nut, chanChamTrong, tuCao } from '../../ui.js';
import { moBangVe } from '../../draw.js';
import { chuanBiTieng, nutTieng, keu, dungDoc } from '../../am_thanh.js';
import { keuCanh } from '../../tieng_canh.js';
import { phaoGiay, lapLanh, itChuyenDong } from '../../hieu_ung.js';
import { khoaXong } from '../../tien_do.js';
import { hanhTrang } from '../../buoi2.js';
import { dich } from '../../dich.js';
import { guiSom } from '../../nop_ket_qua.js';
import { oAnh } from '../o_anh.js';

export const hinhB2 = (ten, lop = '', alt = '') => h('img', {
  class: lop, src: `img/b2n/${ten}.webp`, alt, draggable: 'false', decoding: 'async', on: { error: (e) => e.target.classList.add('hong') },
});

export const nenTranh = (ten, lop = '') => h('div', { class: `n2-nen ${lop}`.trim(), 'aria-hidden': 'true', style: { backgroundImage: `url("img/b2n/${ten}.webp")` } });

// Thanh hành trang: ba lô và tám món, món chưa có là dấu hỏi.
export function thanhHanhTrang() {
  const ds = h('ol', { class: 'ht-ds' });
  const el = h('div', { class: 'ht-thanh', role: 'group', 'aria-label': CHUNG.hanh_trang }, hinhB2('ba_lo', 'ht-balo'), ds);
  const ve = () => {
    const co = hanhTrang();
    ds.replaceChildren(...HANH_TRANG.map((ten, i) => h('li', { class: `ht-mon${co[i] ? ' co' : ''}`, title: co[i] ? ten : '' },
      co[i] ? hinhB2(`ht_${i + 1}`) : h('span', { 'aria-hidden': 'true', text: '?' }), h('span', { class: 'an', text: co[i] ? ten : 'Chưa có' }))));
  };
  ve();
  return { el, ve, mon: (i) => ds.children[i] };
}

// Ô lời nhắc: hình Pai, Mai hoặc trợ lý AI và một câu. kieu: '' (nhắc), 'dung', 'sai'.
export function loiNhac(hinh, chu, lop = '') {
  const anh = hinhB2(hinh, 'n2-nhac-hinh');
  const loi = h('p', { class: 'n2-nhac-chu', text: chu });
  const el = h('div', { class: `n2-nhac ${lop}`.trim(), role: 'status', 'aria-live': 'polite' }, anh, h('div', { class: 'n2-nhac-bong' }, loi));
  return {
    el,
    hien(ten_hinh, cau, kieu = '') { // cau: một câu, hoặc mảng nhiều câu nối nhau
      const chu_moi = [cau].flat().map(dich).join(' ');
      if (loi.textContent === chu_moi && el.dataset.kieu === kieu) return;
      anh.src = `img/b2n/${ten_hinh}.webp`;
      loi.textContent = chu_moi;
      el.dataset.kieu = kieu;
      el.classList.remove('moi');
      void el.offsetWidth; // chạy lại hiệu ứng hiện ra
      el.classList.add('moi');
    },
  };
}

export const nhanAi = (kieu) => h('span', { class: `n2-nhan ${kieu}` }, icon(kieu === 'em' ? 'pencil' : kieu === 'mai' ? 'search' : 'bulb', { co: 18 }),
  h('span', { text: { em: CHUNG.em_viet, ai: CHUNG.ai_gop_y, mai: CHUNG.mai_hoi }[kieu] }));

// Nhóm thẻ để em chạm chọn. ds: [{ id, ten, hinh, mau }]; chon: mã đang chọn, hoặc mảng mã khi nhieu = true;
// rieng: mã không đi cùng mã khác ("AI chưa giúp gì").
export function nhomChon({ nhan, ds, chon, nhieu = false, rieng, lop = '', khi_doi }) {
  let dang = new Set(nhieu ? chon || [] : [chon].filter(Boolean));
  const cac = ds.map((x) => h('button', {
    type: 'button', class: `n2-chon${x.hinh ? ' co-hinh' : ''}`, dataset: { id: x.id }, style: x.mau ? { '--mau': x.mau } : undefined,
    on: { click: (e) => {
      if (!nhieu || (x.id === rieng && !dang.has(rieng))) dang = new Set([x.id]);
      else if (!dang.delete(x.id)) { dang.delete(rieng); dang.add(x.id); }
      ve();
      keu('lat');
      khi_doi(nhieu ? ds.map((y) => y.id).filter((y) => dang.has(y)) : x.id, e.currentTarget);
    } },
  }, x.hinh ? hinhB2(x.hinh) : null, h('span', { text: x.ten }), h('i', { class: 'n2-tich', 'aria-hidden': 'true' }, icon('check', { co: 20 }))));
  const el = h('div', { class: `n2-nhom ${lop}`.trim(), role: 'group', 'aria-label': nhan }, cac);
  const ve = () => {
    cac.forEach((x) => x.setAttribute('aria-pressed', String(dang.has(x.dataset.id))));
    el.classList.toggle('da-chon', dang.size > 0);
  };
  ve();
  return { el, bo: () => { dang = new Set(); ve(); } };
}

// Ô chữ: ngan (một dòng) hoặc tự cao theo nội dung. khi_go nhận chữ đang có.
export function oViet({ nhan, goi_y, gia_tri = '', dai = 160, ngan = false, khi_go }) {
  const o = h(ngan ? 'input' : 'textarea', {
    class: ngan ? 'o-nhap' : 'o-chu', maxlength: String(dai), value: gia_tri, 'aria-label': nhan, placeholder: goi_y, autocomplete: 'off',
    ...(ngan ? { type: 'text', enterkeyhint: 'done' } : { rows: 2, enterkeyhint: 'enter' }),
    on: { input: () => khi_go(o.value) },
  });
  if (!ngan) tuCao(o);
  return o;
}

// Ảnh của em trong kho của máy: đặt vào thẻ img, mở bảng vẽ. Rời màn thì thu hồi các địa chỉ tạm.
export function khoAnh(k) {
  const tam = new Set();
  k.don.add(() => tam.forEach((u) => URL.revokeObjectURL(u)));
  let dang_ve = false; // chạm đúp nút Vẽ: chỉ mở một bảng vẽ
  return {
    async napAnhNho(img, khoa) {
      const ban_ghi = await layAnh(khoa);
      URL.revokeObjectURL(img.dataset.url || '');
      tam.delete(img.dataset.url);
      if (!ban_ghi?.blob) {
        img.removeAttribute('src');
        return null;
      }
      img.dataset.url = URL.createObjectURL(ban_ghi.blob);
      tam.add(img.dataset.url);
      img.src = img.dataset.url;
      return ban_ghi;
    },
    async ve(khoa, tieu_de) {
      if (dang_ve) return;
      dang_ve = true;
      try {
        await moBangVe({ tieu_de, anh_cu: (await layAnh(khoa))?.blob, khi_luu: (blob) => datAnh(khoa, { blob, loai: 've' }) });
      } finally {
        dang_ve = false;
      }
    },
  };
}

// Ảnh chụp tờ giấy em viết (bản nháp, bản chốt): chụp xong thì hiện ảnh và nút đổi thành Chụp lại. khi_doi(co): báo mỗi lần
// có ảnh hoặc mất ảnh.
export function chupGiay(kho, { khoa, ten, chup, chup_lai, khi_doi }) {
  const doi = () => {
    const co = coAnh(khoa);
    o.vung.hidden = !co;
    o.cac_nut[0].querySelector('span').textContent = dich(co ? chup_lai : chup);
    khi_doi?.(co);
  };
  const o = oAnh({ ...kho, doi }, { khoa, ten, cat: false, webcam: true, nhan_chup: chup, trong: [], lop: 'n2-anh-nhap' });
  doi();
  return o;
}

// noi_ve, ten_ve, hinh_ve: nơi nút lùi và nút chính của màn kết đưa em tới, bình thường là ngọn núi.
export function khungB2(id, { noi_ve = '#/b/2', ten_ve = CHUNG.ve_nui, hinh_ve = 'mountain', ten_lui = `Về ${CHUNG.ten_nui}` } = {}) {
  const i = HOAT_DONG_B2.findIndex((x) => x.id === id);
  const hd = HOAT_DONG_B2[i];
  const don = new Set(); // việc dọn khi rời màn
  document.querySelectorAll('.thong-bao').forEach((cu) => cu.remove()); // lời nhắc của ngọn núi không theo em vào đây
  const than = h('div', { class: 'n2-than' });
  const thanh = thanhHanhTrang();
  const [tu, den] = hd.trang;
  const el = h('main', { class: `man man-b2 b2m-${id}` },
    nenTranh(hd.nen),
    h('header', { class: 'dau n2-dau' },
      h('a', { class: 'nut nut-phu nut-tron', href: noi_ve, 'aria-label': ten_lui }, icon('arrow_left')),
      h('div', { class: 'dau-chu' },
        h('p', { class: 'dau-phu' }, `Hoạt động ${i + 1}/${HOAT_DONG_B2.length}`, h('span', { class: 'dau-slide', text: tu === den ? ` · Slide trang ${tu}` : ` · Slide trang ${tu} đến ${den}` })),
        h('h1', { class: 'tieu-de', tabindex: '-1', text: hd.ten })),
      thanh.el,
      nutTieng()),
    than);
  chuanBiTieng();

  // Đổi nội dung của màn sang bước khác: hiện từ trên cùng, cú chạm thừa không rơi vào nút mới.
  const ve = (...con) => {
    than.replaceChildren(...con.flat(Infinity).filter(Boolean));
    than.classList.remove('moi');
    void than.offsetWidth;
    than.classList.add('moi');
    window.scrollTo(0, 0);
    chanChamTrong(than);
  };

  const luuSao = () => {
    if (!lay('ho_so') || lay(khoaXong(2, id)) === true) return;
    datNgay(khoaXong(2, id), true);
    guiSom();
  };

  // Màn kết: món mới bay vào thanh hành trang, câu nối, nút leo tiếp. noi_dung: phần riêng của hoạt động.
  const xong = ({ tieu_de, noi_dung = [], hinh = 'pai_nhay', xem_lai = null, cau_noi = hd.noi, cac_mon = hd.mon, moi = lay(khoaXong(2, id)) !== true }) => {
    luuSao();
    const tieu = h('h2', { class: 'n2-xong-ten', tabindex: '-1', text: tieu_de });
    const mon = cac_mon.map((m) => h('div', { class: 'n2-mon-moi' }, hinhB2(`ht_${m + 1}`), h('p', {}, h('small', { text: CHUNG.em_co_them }), h('b', { text: HANH_TRANG[m] }))));
    ve(h('section', { class: 'n2-xong' },
      h('div', { class: 'n2-xong-tren' }, hinhB2(hinh, 'n2-xong-hinh'), h('div', { class: 'n2-xong-chu' }, tieu, mon.length ? h('div', { class: 'n2-hang-mon' }, mon) : null)),
      noi_dung,
      h('div', { class: 'n2-xong-duoi' }, h('p', { class: 'n2-cau-noi', text: cau_noi }),
        h('div', { class: 'hang-nut' },
          h('a', { class: 'nut nut-chinh nut-to moi-bam', href: noi_ve }, icon(hinh_ve), h('span', { text: ten_ve })),
          xem_lai ? nut('Xem lại', { bieu_tuong: 'repeat', kieu: 'phu', lop: 'nut-to', on: xem_lai }) : null))));
    if (!moi) {
      thanh.ve();
      return;
    }
    tieu.focus({ preventScroll: true });
    phaoGiay(70);
    keu('xong');
    const hen = setTimeout(() => mon.forEach((x, j) => bayVaoBaLo(x.querySelector('img'), thanh, cac_mon[j], j * 260)), itChuyenDong() ? 0 : 1100);
    don.add(() => clearTimeout(hen));
  };

  return {
    el, than, hd, don, ve, xong, thanh,
    don_dep: () => {
      don.forEach((fn) => fn());
      dungDoc();
    },
  };
}

// Bản sao của món mới bay từ màn kết xuống đúng ô của nó trên thanh hành trang.
function bayVaoBaLo(hinh, thanh, m, cho) {
  const den = thanh.mon(m)?.getBoundingClientRect();
  const tu = hinh?.getBoundingClientRect();
  if (!den || !tu?.width || itChuyenDong() || !document.body.animate) {
    thanh.ve();
    return;
  }
  const sao = h('img', { class: 'n2-bay', src: hinh.src, alt: '', style: { left: `${tu.left}px`, top: `${tu.top}px`, width: `${tu.width}px` } });
  document.body.append(sao);
  const [dx, dy] = [den.left + den.width / 2 - tu.left - tu.width / 2, den.top + den.height / 2 - tu.top - tu.height / 2];
  sao.animate([
    { transform: 'none' },
    { transform: `translate(${dx * 0.45}px, ${dy * 0.3 - 90}px) scale(1.15) rotate(-14deg)`, offset: 0.45 },
    { transform: `translate(${dx}px, ${dy}px) scale(${den.width / tu.width}) rotate(0deg)` },
  ], { duration: 820, delay: cho, easing: 'cubic-bezier(.4,.1,.3,1)', fill: 'both' }).finished.catch(() => {}).then(() => {
    sao.remove();
    if (!thanh.el.isConnected) return;
    thanh.ve();
    const o = thanh.mon(m);
    o.classList.add('vua-co');
    lapLanh(o, 8);
    keuCanh('bup');
  });
}
