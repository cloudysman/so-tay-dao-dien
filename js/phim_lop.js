// Phim của lớp: khủng long thả diều, bốn phần diễn bằng canh_dieu.js, cách giải quyết theo lựa chọn (chim, doi_huc...).
// Trò Cứu diều, hoạt động Chiếu phim nháp và Màn hình lớp của thầy cùng chiếu bằng tệp này.
import { RONG, CAO, napHinh, em, doan } from './san_khau.js';
import { HINH_DIEU, CANH, phimLop } from './canh_dieu.js';
import { moRap, phuDe, roPhuDe, hopTron, catDong, TIEU_DE, NUT_CHU } from './rap.js';
import { PHAN } from './content.js';
import { CUU_DIEU, CHUNG } from './noi_dung_b2.js';
import { cachPhim } from './buoi2.js';
import { h } from './ui.js';

// Bốn câu nối thành câu chuyện của phim: [{ noi, cau, nen, chu }].
export function cauPhimLop(cach) {
  const c = cachPhim(cach);
  const cau = ['thả diều thật cao', CUU_DIEU.kho[0].cau, c.gon, c.ket];
  return ['p1', 'p2', 'p3', 'p4'].map((p, i) => ({ noi: i ? PHAN[p].noi : `Khủng long ${PHAN.p1.noi}`, cau: cau[i], nen: PHAN[p].nen, chu: PHAN[p].chu }));
}

// Câu chuyện của phim viết thành 4 dòng, từ nối nằm trong ô màu của phần; dòng cuối hỏi bài học của phim.
export const bangCau = (cach) => h('ol', { class: 'cd-cau-phim' },
  cauPhimLop(cach).map((x) => h('li', {},
    h('b', { style: { '--nen': x.nen, '--chu': x.chu }, text: x.noi }), h('span', { text: x.cau }))),
  h('li', { class: 'cd-hoi-cuoi', style: { '--nen': PHAN.p4.nhat }, text: CUU_DIEU.hoi_cuoi }));

// Ảnh tĩnh của một cảnh (hình cuối), dùng làm tranh trên thẻ.
export function anhCanh(canh) {
  const c = h('canvas', { class: 'cd-anh', width: 480, height: 320, 'aria-hidden': 'true' });
  const ctx = c.getContext('2d');
  ctx.scale(480 / RONG, 320 / CAO);
  canh.ve(ctx, canh.dai);
  return c;
}

// Cảnh nào cũng kéo máy quay riêng, nên vẽ xong thì trả khung về như cũ.
function veCanh(ctx, canh, t) {
  ctx.save();
  canh.ve(ctx, t);
  ctx.restore();
}

function bangChu(ctx, p, nen, chu_nen, dong) {
  ctx.fillStyle = `rgba(16, 42, 67, ${0.42 * p})`;
  ctx.fillRect(0, 0, RONG, CAO);
  ctx.globalAlpha = p;
  ctx.translate(RONG / 2, CAO / 2 + 34 * (1 - p));
  ctx.fillStyle = nen;
  hopTron(ctx, -430, -150, 860, 300, 44);
  ctx.fill();
  ctx.fillStyle = chu_nen;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const [chu, co, phong, y] of dong) {
    ctx.font = `${co}px ${phong}`;
    ctx.fillText(catDong(ctx, chu, 780, 1)[0] || '', 0, y);
  }
}

// tua: dòng chữ to ở thẻ mở đầu (biệt danh đạo diễn, hoặc "của lớp mình" trên Màn hình lớp).
export function doanPhimLop(cach, { tren = 'Phim của đạo diễn', tua }) {
  const cau = cauPhimLop(cach);
  const canh = phimLop(cach);
  const cuoi = canh[canh.length - 1];
  return [
    {
      dai: 2.6, tieng: [[0, 'may_chieu']],
      ve: (ctx, tl) => {
        veCanh(ctx, CANH.muon, 0.2);
        bangChu(ctx, em(doan(tl, 0.1, 0.6)), '#FFF7E8', '#102A43', [[tren, 50, NUT_CHU, -58], [tua, 92, TIEU_DE, 44]]);
      },
    },
    ...canh.map((c, i) => ({
      dai: c.dai, tieng: c.tieng,
      ve: (ctx, tl) => {
        veCanh(ctx, c, tl);
        phuDe(ctx, [0, 0, RONG, CAO], { ...cau[i], co: 42, ro: roPhuDe(tl, c.dai) });
      },
    })),
    {
      dai: 3.4, cat: true, nhac: 0.25, tieng: [[0.3, 'vo_tay']],
      ve: (ctx, tl) => {
        veCanh(ctx, cuoi, cuoi.dai + tl);
        bangChu(ctx, em(doan(tl, 0.1, 0.6)), PHAN.p4.nen, PHAN.p4.chu, [['Hết', 92, TIEU_DE, -44], [CUU_DIEU.hoi_cuoi, 56, NUT_CHU, 62]]);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `28px ${NUT_CHU}`;
        ctx.fillText(CHUNG.tranh_ai, 0, 200);
      },
    },
  ];
}

export function chieuPhimLop(cach, { tren, tua, luu = true, khi_xem_het, khi_thoat }) {
  moRap({
    nhan: 'Phim của lớp', rong: RONG, cao: CAO, chuyen: 0.5, nap: napHinh(HINH_DIEU), doan: doanPhimLop(cach, { tren, tua }),
    ten_tep: luu ? 'phim-khung-long-tha-dieu' : '', tieu_de_tep: 'Phim khủng long thả diều', khi_xem_het, khi_thoat,
  });
}
