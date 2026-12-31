// Các khối của bài về nhà buổi 2 (slide trang 22):
//   phim_4     xem lại phim 4 khung và bốn khung tranh
//   cho_sua    bài 1: em chỉ vào khung muốn sửa, sửa câu hay sửa hình; nằm trong khối viết, dưới câu hỏi
//   clip       lời gợi ý để em kể trong 60 đến 90 giây, lấy từ bài em đã làm (khung chung: khoi_clip.js)
//   thu_thach  phim ở nhà: em làm lại cả bốn bước như ở lớp cho một chuyện Tết mới, nếu thích
import { VE_NHA, CHANG, XET, BUOC_NHA, PHIM_NHA } from '../noi_dung_b2.js';
import { lay } from '../db.js';
import { h, icon, nut, xacNhan } from '../ui.js';
import { dich, cuaEm } from '../dich.js';
import { keu } from '../am_thanh.js';
import { khoaKhoi } from '../tien_do.js';
import { CHANG_4, KHOA_KHUNG, NHA, cauCua, chuChoSua, coCham, docChoSua, docHat, docTT, luuChoSua, luuTT, soKhung } from '../buoi2.js';
import { boPhimNha, chepTuLop, coPhimLop, coPhimNha, tuPhimLop, xongPhimNha } from '../phim_nha.js';
import { khoiClip } from './khoi_clip.js';
import { nhomChon } from './b2/khung_b2.js';
import { duongNha, nhaNho } from './b2/khung_nha.js';
import { bonKhung } from './b2/khung_tranh.js';
import { chieuPhim4Khung } from './b2/phim_thu.js';

// Phần em chọn Đổi ở lớp (hoạt động Giữ, Đổi, Đừng) và lý do, để bài về nhà nối tiếp; chưa chọn thì là hai chuỗi rỗng.
function doiOLop() {
  const { cai, vi } = docTT('giu-doi-dung').doi || {};
  return [dich(XET.cai.find((x) => x.id === cai)?.ten || ''), coCham(String(vi || '').trim())];
}

// ctx: xem screens/hoat_dong.js.
export function khoiBuoi2(ctx) {
  const { buoi, hd } = ctx;

  const khoiPhim4 = () => {
    const [phan, vi] = doiOLop();
    const nho = phan || vi ? h('p', { class: 'n2-loi-giua', text: VE_NHA.o_lop(phan === 'Tết' ? phan : phan.toLowerCase(), vi) }) : null;
    if (!soKhung()) { // máy của bố mẹ có thể chưa tới hoạt động 6: bấm nút là mở luôn, chụp xong quay về đây
      return h('section', { class: 'the khoi-phim-4 rong' }, h('p', { class: 'nhac' }, icon('alert_triangle', { co: 22 }), h('span', { text: VE_NHA.chua_tranh })),
        h('div', { class: 'hang-nut' }, h('a', { class: 'nut nut-phu', href: '#/b2/khung/ve-nha', on: { click: () => luuTT('khung', { mo: true }) } }, icon('camera'), h('span', { text: VE_NHA.them_tranh }))));
    }
    const ban_ghi = []; // nạp sẵn để bấm là phim chạy ngay (tiếng cần chạy trong lúc bấm)
    KHOA_KHUNG.forEach((khoa, i) => ctx.napAnhNho(h('img'), khoa).then((x) => { ban_ghi[i] = x; }));
    return h('section', { class: 'the khoi-phim-4 rong' }, bonKhung(ctx),
      h('div', { class: 'hang-nut' }, nut(VE_NHA.xem_phim, { bieu_tuong: 'player_play', kieu: 'chinh', lop: 'nut-to', on: () => chieuPhim4Khung(ban_ghi) })), nho);
  };

  // Bài 1: em chạm vào khung muốn sửa (máy chưa có tranh thì chọn theo tên chặng) hoặc cả phim, rồi chọn sửa câu, sửa hình. Phim ở lớp
  // giữ nguyên tới buổi cuối, nên nút Sửa khung này mở bản chép ở phim ở nhà; em đang làm một phim khác ở nhà thì không có nút ấy.
  const khoiChoSua = () => {
    const { khung, cau, hinh } = docChoSua();
    const co_tranh = soKhung() > 0;
    const tranh = co_tranh ? bonKhung(ctx, { chon: khung, khi_chon: (so) => { keu('lat'); nhom.bo(); chonKhung(so); } }) : null;
    const nhom = nhomChon({
      nhan: co_tranh ? VE_NHA.chon_khung : VE_NHA.chon_chang, chon: String(khung || ''), lop: 'n2-cho-sua',
      ds: [...(co_tranh ? [] : CHANG_4.map((p, i) => ({ id: String(i + 1), ten: CHANG[p].ten, mau: CHANG[p].nen }))), { id: 'ca', ten: VE_NHA.ca_phim }],
      khi_doi: (id) => chonKhung(Number(id) || 'ca'),
    });
    const cach = nhomChon({
      nhan: VE_NHA.sua_the_nao, ds: [{ id: 'cau', ten: VE_NHA.sua_cau }, { id: 'hinh', ten: VE_NHA.sua_hinh }], chon: [cau && 'cau', hinh && 'hinh'].filter(Boolean), nhieu: true, lop: 'n2-cho-sua',
      khi_doi: (ds) => { luuChoSua({ cau: ds.includes('cau'), hinh: ds.includes('hinh') }); doi(); },
    });
    const nut_sua = nut(VE_NHA.sua_khung_nay, { bieu_tuong: 'chevron_right', on: async () => {
      nut_sua.disabled = true;
      if (!coPhimNha() && !(await chepTuLop())) { // máy hết chỗ: kho đã báo
        nut_sua.disabled = false;
        return;
      }
      const { khung: so, cau: sua_cau, hinh: sua_hinh } = docChoSua();
      NHA.luuTT('khung', { can_sua: sua_cau && sua_hinh ? so : null }); // sửa câu trước; xong câu thì màn kết mời sửa hình khung này
      location.hash = so === 'ca' ? duongNha() : duongNha(sua_cau ? 'viet' : 'khung', so);
    } });
    const chonKhung = (so) => {
      luuChoSua({ khung: so });
      tranh?.querySelectorAll('button').forEach((x, i) => x.setAttribute('aria-pressed', String(so === i + 1)));
      doi();
    };
    const ve = () => {
      const x = docChoSua();
      cach.el.hidden = !x.khung;
      nut_sua.hidden = !x.khung || !(x.cau || x.hinh) || !coPhimLop() || (coPhimNha() && !tuPhimLop());
      nut_sua.querySelector('span').textContent = dich(x.khung === 'ca' ? VE_NHA.sua_phim_nay : VE_NHA.sua_khung_nay);
    };
    const doi = () => { ve(); ctx.doi(); };
    ve();
    return h('div', { class: 'khoi-cho-sua' }, h('p', { class: 'nhac', text: co_tranh ? VE_NHA.chon_khung : VE_NHA.chon_chang }), tranh, h('div', { class: 'hang-nut' }, nhom.el, cach.el, nut_sua));
  };

  // Lời gợi để em kể, lấy từ bài em đã làm: [câu hỏi, chữ của em nếu có].
  const khoiKe = (k) => {
    const x = docHat();
    const o_sua = h('span'); // đổi theo bài 1 ngay lúc em làm
    const veSua = () => o_sua.replaceChildren(cuaEm([chuChoSua(), String(lay('b2.ve_nha.sua') || '').trim()].filter(Boolean).join(' ')
      || doiOLop().filter(Boolean).join(': ') || dich(VE_NHA.muon_sua_goi)));
    ctx.nghe.add(veSua);
    veSua();
    const doan = [
      [VE_NHA.y_tuong, h('span', {}, cuaEm(x.ten ? [x.ten, dich(x.ten_tet)].filter(Boolean).join(', ') : dich(VE_NHA.y_tuong_goi)))],
      [VE_NHA.bon_chang, h('ul', {}, CHANG_4.map((p) => h('li', { style: { '--mau': CHANG[p].nen } }, cauCua(p) ? cuaEm(cauCua(p)) : CHANG[p].hoi)))],
      [VE_NHA.ai_giup, h('span', { text: VE_NHA.ai_giup_goi })],
      [VE_NHA.muon_sua, o_sua],
    ];
    return khoiClip(ctx, k, doan.map(([ten, goi]) => h('li', {}, h('b', { text: ten }), goi)));
  };

  // Phim ở nhà: một nút chính theo chỗ em đang làm (bắt đầu, làm tiếp, chiếu phim). Bỏ phim đang có thì hỏi trước.
  const khoiThuThach = (k) => {
    const co = coPhimNha();
    const xong = xongPhimNha();
    const buoc = BUOC_NHA[NHA.tramKe() - 1];
    const [loi, nho] = xong ? [PHIM_NHA.loi_xong, PHIM_NHA.nho_xong] : co ? [PHIM_NHA.loi_do, PHIM_NHA.da_luu] : [PHIM_NHA.loi, PHIM_NHA.nho];
    const ghi_cu = String(lay(khoaKhoi(buoi.so, hd, k)) || '').trim(); // chữ em gõ lúc thẻ này còn là một ô viết
    const nutDi = (href, chu, bieu_tuong, kieu = 'phu') => h('a', { class: `nut nut-${kieu}${kieu === 'chinh' ? ' nut-to' : ''}`, href }, icon(bieu_tuong), h('span', { text: chu }));
    const thayPhim = (chu, bieu_tuong, hoi, lam) => {
      const b = nut(chu, { bieu_tuong, on: async () => {
        if (co && !(await xacNhan({ ...hoi, dong_y: PHIM_NHA.thay, thoi: PHIM_NHA.giu, nguy_hiem: true }))) return;
        b.disabled = true;
        if (await lam()) location.hash = duongNha();
        else b.disabled = false;
      } });
      return b;
    };
    const cac_nut = xong ? [nutDi(duongNha('chieu'), PHIM_NHA.chieu, 'movie', 'chinh'), nutDi(duongNha(), PHIM_NHA.sua, 'pencil'), thayPhim(PHIM_NHA.khac, 'plus', PHIM_NHA.hoi_khac, boPhimNha)]
      : [co ? nutDi(duongNha(buoc.id), PHIM_NHA.lam_tiep(buoc.ten), buoc.hinh, 'chinh') : nutDi(duongNha(), PHIM_NHA.bat_dau, 'home', 'chinh'),
        coPhimLop() && thayPhim(PHIM_NHA.tu_lop, 'copy', PHIM_NHA.hoi_chep, chepTuLop)];
    const the = h('section', { class: 'the khoi-thu-thach rong' }, nhaNho().el,
      h('div', { class: 'tt-chu' }, h('h3', { text: PHIM_NHA.the_ten }),
        h('p', { text: loi }), h('p', { class: 'nhac', text: nho }),
        ghi_cu ? h('p', { class: 'tt-ghi-cu' }, h('b', { text: PHIM_NHA.ghi_cu }), ' ', cuaEm(ghi_cu)) : null,
        h('div', { class: 'hang-nut' }, cac_nut), !xong && coPhimLop() ? h('p', { class: 'nhac', text: PHIM_NHA.con_nguyen }) : null));
    // Em vừa ở ngôi nhà về: trang mở ngay tại thẻ này. Em về để nộp bài mà màn thấp quá thì cuộn thêm cho thấy nút nộp.
    const cho_den = location.hash.split('/').pop();
    if (cho_den.startsWith('phim-o-nha')) requestAnimationFrame(() => {
      the.scrollIntoView();
      if (cho_den.endsWith('-nop')) document.querySelector('.khoi-nop .nut-chinh')?.scrollIntoView({ block: 'nearest' });
    });
    return the;
  };

  return { phim_4: khoiPhim4, cho_sua: khoiChoSua, clip: khoiKe, thu_thach: khoiThuThach };
}
