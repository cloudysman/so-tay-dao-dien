// Bài buổi 2 làm ở nhà (slide trang 23 dặn), dùng tờ giấy 4 khung em vẽ ở lớp:
//   ca_to     chụp cả tờ giấy một lần, máy tự chia thành 4 khung
//   khung     một khung truyện tranh: tranh, từ nối in sẵn và câu của em (câu để trống cũng được)
//   phim      chiếu phim nháp ghép từ 4 khung, có chế độ Em kể
//   phim_lop  xem lại và lưu phim khủng long thả diều em chọn ở trò Cứu diều
// Bài mở khi em gõ số của trò cuối buổi (trang 22) hoặc bấm link thầy gửi. Trước đó thì hiện màn gõ số (manGoSoVeNha), để
// trong giờ học em không mở bài này trước; máy khác ở nhà gõ số trong tin nhắn của thầy.
import { PHAN, KHOA_PHIM, timHoatDong } from '../content.js';
import { CHUNG } from '../noi_dung_b2.js';
import { lay, datNgay, datAnh, coAnh } from '../db.js';
import { h, icon, nut, xacNhan } from '../ui.js';
import { khoaKhoi } from '../tien_do.js';
import { moPhim } from '../film.js';
import { chieuPhimLop, bangCau } from '../phim_lop.js';
import { catAnh } from '../photo.js';
import { coWebcam } from '../chup_webcam.js';
import { daGo, phanMo } from '../mat_ma.js';
import { docCuuDieu, cauKhung } from '../buoi2.js';
import { oAnh, layNguon } from './o_anh.js';
import { manGoSo } from './b2/cho_so.js';

const TO_GIAY = Math.SQRT2; // tờ giấy nằm ngang: rộng gấp 1,41 lần cao
const NET_CA_TO = 2400; // px: chụp cả tờ thì giữ ảnh nét hơn, mỗi khung còn khoảng 1200 px

export const veNhaDaMo = () => daGo('tho') || phanMo('ve_nha') || KHOA_PHIM.khung.some(coAnh);

export function manGoSoVeNha(id) {
  const { hd } = timHoatDong(2, id);
  const cho = manGoSo({ khi_dung: () => window.dispatchEvent(new HashChangeEvent('hashchange')), loi: CHUNG.cho_ve_nha });
  return {
    el: h('main', { class: 'man man-b1 b2-go-so' },
      h('header', { class: 'dau b1-dau' },
        h('a', { class: 'nut nut-phu nut-tron', href: '#/', 'aria-label': 'Về trang chủ' }, icon('arrow_left')),
        h('div', { class: 'dau-chu' }, h('p', { class: 'dau-phu', text: 'Buổi 2' }), h('h1', { class: 'tieu-de', tabindex: '-1', text: hd.ten }))),
      h('div', { class: 'b1-than' }, cho.el)),
    don_dep: cho.don_dep,
  };
}

// ctx: xem screens/hoat_dong.js.
export function khoiBuoi2(ctx) {
  const { buoi, hd, nghe } = ctx;
  const cac_o = []; // ô ảnh của 4 khung, vẽ lại sau khi chụp cả tờ

  const khoiCaTo = () => {
    let dang_lam = false; // chạm đúp: chỉ mở một lần chụp
    const chupCaTo = async (chup) => {
      if (dang_lam) return;
      dang_lam = true;
      try {
        const nguon = await layNguon({ chup, webcam: true, canh: NET_CA_TO });
        if (!nguon) return;
        const bon = await catAnh(nguon, null, { ti_le: TO_GIAY, chia_4: true });
        if (!bon) return;
        if (KHOA_PHIM.khung.some(coAnh) && !await xacNhan({
          tieu_de: 'Thay tranh đang có?', loi: 'Ảnh vừa chụp sẽ thay tranh ở cả 4 khung.', dong_y: 'Thay', thoi: 'Giữ tranh cũ',
        })) return;
        for (const [i, x] of bon.entries()) if (!await datAnh(KHOA_PHIM.khung[i], { ...x, loai: 'anh' })) return;
        cac_o.forEach((o) => o.capNhat());
      } finally {
        dang_lam = false;
      }
    };
    return h('section', { class: 'the khoi-ca-to rong' },
      h('div', { class: 'ca-to-giay', 'aria-hidden': 'true' }, ['p1', 'p2', 'p3', 'p4'].map((p, i) => h('i', { style: { '--nen': PHAN[p].nen }, text: String(i + 1) }))),
      h('div', { class: 'ca-to-chu' },
        h('h3', { text: 'Chụp cả tờ giấy' }),
        h('p', { class: 'nhac', text: 'Đặt tờ giấy nằm ngang, khung 1 ở góc trên bên trái. Em chụp một lần, máy chia thành 4 khung.' }),
        h('div', { class: 'khoi-duoi' }, nut('Chụp cả tờ giấy', { bieu_tuong: 'camera', kieu: 'chinh', lop: 'nut-to', on: () => chupCaTo(true) }),
          nut('Chọn ảnh có sẵn', { bieu_tuong: 'photo', kieu: 'phu', on: () => chupCaTo(false) }))));
  };

  const khoiKhung = (k) => {
    const p = PHAN[k.phan];
    const o = oAnh(ctx, {
      khoa: khoaKhoi(buoi.so, hd, k), ten: `tranh khung ${p.ten}`, ve_ngay: true, ten_ve: `Khung ${p.ten}`, webcam: true,
      nhan_chup: 'Chụp khung này', nhan_chon: coWebcam() ? 'Chọn ảnh có sẵn' : '',
      trong: [icon(p.icon, { co: 40 }), h('strong', { text: p.ten }), h('span', { text: 'Chưa có tranh' })],
    });
    cac_o.push(o);
    const noi = h('span', { class: 'khung-noi' });
    const veNoi = () => { noi.textContent = cauKhung(k.phan).noi; };
    nghe.add(veNoi); // em đổi nhân vật thì "Chú mèo muốn" đổi theo
    veNoi();
    return h('section', { class: 'the khoi-khung', style: { '--mau': p.nen, '--nhat': p.nhat } },
      h('div', { class: 'khoi-dau' }, ctx.chipPhan(k.phan), h('h3', { text: p.hoi })),
      o.vung,
      h('div', { class: 'khung-viet' }, noi, ctx.oChu(`b${buoi.so}.kich_ban.${k.phan}`, `Câu của khung ${p.ten}`, 'Để trống cũng được, hoặc nhờ bố mẹ gõ giúp')),
      h('div', { class: 'khoi-duoi' }, o.cac_nut));
  };

  const khoiPhim = (k) => {
    const khoa = khoaKhoi(buoi.so, hd, k);
    const ban_ghi = []; // nạp sẵn để bấm Chiếu phim là chạy ngay (tiếng cần chạy trong lúc bấm)
    const o_nho = KHOA_PHIM.khung.map((kk, i) => {
      const p = PHAN[`p${i + 1}`];
      const img = h('img', { alt: p.ten, hidden: true });
      const trong = h('span', { class: 'khung-trong nho' }, icon(p.icon, { co: 28 }), h('strong', { text: p.ten }));
      ctx.napAnhNho(img, kk).then((bg) => {
        ban_ghi[i] = bg;
        img.hidden = !bg;
        trong.hidden = !!bg;
      });
      return h('div', { class: 'phim-o', style: { '--nhat': p.nhat } }, img, trong);
    });
    const chieu = (ke) => moPhim({
      biet_danh: lay('ho_so').biet_danh, ke,
      khung: KHOA_PHIM.khung.map((_, i) => {
        const p = PHAN[`p${i + 1}`];
        return { ten: p.ten, nen: p.nen, nhat: p.nhat, chu: p.chu, icon: p.icon, anh: ban_ghi[i]?.blob, ...cauKhung(`p${i + 1}`), hoi_hop: i === 1 };
      }),
      khi_xem_het: () => {
        datNgay(khoa, true);
        ctx.doi();
      },
    });
    return h('section', { class: 'the khoi-phim rong' },
      h('div', { class: 'phim-luoi' }, o_nho),
      h('p', { class: 'nhac', text: 'Phim dài khoảng nửa phút. Bấm Em kể thì phim dừng ở từng khung, em kể xong mới chạm để sang khung sau.' }),
      h('div', { class: 'hang-nut' },
        nut('Chiếu phim', { bieu_tuong: 'player_play', kieu: 'chinh', lop: 'nut-to', on: () => chieu(false) }),
        nut('Em kể', { bieu_tuong: 'microphone', kieu: 'phu', lop: 'nut-to', on: () => chieu(true) })));
  };

  const khoiPhimLop = () => {
    const { chon, da_xem } = docCuuDieu();
    if (!chon || !da_xem) return null;
    return h('section', { class: 'the khoi-phim-lop rong' },
      h('h3', { text: 'Phim khủng long thả diều của em' }), bangCau(chon),
      h('div', { class: 'hang-nut' }, nut('Chiếu phim khủng long', { bieu_tuong: 'movie', kieu: 'phu', lop: 'nut-to',
        on: () => chieuPhimLop(chon, { tua: lay('ho_so').biet_danh }) })));
  };

  return { ca_to: khoiCaTo, khung: khoiKhung, phim: khoiPhim, phim_lop: khoiPhimLop };
}
