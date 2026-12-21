// Mục dành cho bố mẹ, thầy: cách thêm app vào màn hình chính, chỗ lưu bài, xoá toàn bộ bài làm.
import { xoaHet, thongTinLuu, xinLuuBen } from '../db.js';
import { h, icon, nut, hinhNhanVat, xacNhan, thongBao, hopLuuTep } from '../ui.js';
import { xuatPdfTongKet } from '../tong_ket.js';

const PHIEN_BAN_APP = 'Bản thử 1.3.0 (21/12/2026)';

const buoc = (...con) => h('li', {}, ...con);

export function manBoMe() {
  const thong_tin = h('p', { class: 'nhac', text: 'Đang xem dung lượng…' });
  thongTinLuu().then(({ ben, dung }) => {
    const mb = dung === null ? 'chưa rõ' : `${(dung / 1048576).toFixed(1).replace('.', ',')} MB`;
    const ben_chu = ben === true ? 'trình duyệt đã đồng ý giữ lâu dài' : ben === false ? 'trình duyệt chưa hứa giữ lâu dài' : 'chưa rõ trình duyệt có giữ lâu dài không';
    thong_tin.textContent = `Bài làm trên máy này đang dùng khoảng ${mb}; ${ben_chu}.`;
  });

  const nut_xoa = nut('Xoá toàn bộ bài làm trên máy', {
    bieu_tuong: 'trash', kieu: 'nguy',
    on: async () => {
      const dong_y = await xacNhan({
        tieu_de: 'Xoá toàn bộ bài làm?',
        loi: 'Mọi chữ, tranh, ảnh chụp và biệt danh trên máy này sẽ mất hẳn, không lấy lại được.',
        dong_y: 'Xoá hết', thoi: 'Không xoá', nguy_hiem: true,
      });
      if (!dong_y) return;
      await xoaHet();
      thongBao('Đã xoá toàn bộ bài làm trên máy.');
      location.hash = '#/chao';
    },
  });

  const nut_pdf = nut('Xuất PDF tổng kết', {
    bieu_tuong: 'download', kieu: 'chinh',
    on: async (e) => {
      const b = e.currentTarget;
      b.disabled = true;
      thongBao('Đang tạo PDF, chờ một chút nhé.');
      try {
        const { tep, bia, so_trang } = await xuatPdfTongKet();
        if (b.isConnected) hopLuuTep({ tieu_de: `PDF tổng kết (${so_trang} trang)`, tep, xem_truoc: 'pdf', anh_xem: bia });
      } catch (loi) {
        console.warn('Không tạo được PDF tổng kết', loi);
        thongBao('Chưa tạo được PDF, bấm thử lại nhé.', { ms: 4000 });
      } finally {
        b.disabled = false;
      }
    },
  });

  const el = h('main', { class: 'man man-bo-me' },
    h('header', { class: 'dau' },
      h('a', { class: 'nut nut-phu nut-tron', href: '#/', 'aria-label': 'Về trang chủ' }, icon('arrow_left')),
      h('div', { class: 'dau-chu' }, h('h1', { class: 'tieu-de', tabindex: '-1', text: 'Dành cho bố mẹ, thầy' }))),

    h('section', { class: 'the bm-the bm-pdf' },
      h('h2', {}, icon('download'), ' Xuất PDF tổng kết'),
      h('p', { text: 'Gom kết quả trò chơi và bài làm trên máy này thành một tệp PDF khổ A4: trang đầu tóm tắt từng hoạt động, các trang sau ghi từng câu, từng thẻ và ảnh bài làm. Gửi tệp cho thầy qua Zalo hoặc in ra.' }),
      h('div', { class: 'hang-nut' }, nut_pdf)),

    h('section', { class: 'the bm-the' },
      h('h2', {}, icon('device_ipad'), ' Thêm app vào màn hình chính (iPad)'),
      h('ol', { class: 'ds-buoc' },
        buoc('Mở trang của app bằng Safari.'),
        buoc('Bấm nút Chia sẻ ', icon('share_ios', { co: 22 }), ' ở thanh trên cùng.'),
        buoc('Chọn ', h('strong', { text: 'Thêm vào MH chính' }), ' (Add to Home Screen), rồi bấm ', h('strong', { text: 'Thêm' }), '.'),
        buoc('Từ nay mở app bằng biểu tượng Pai trên màn hình chính.')),
      h('p', { class: 'nhac' }, icon('alert_triangle', { co: 22 }),
        h('span', { text: 'Nếu chỉ mở bằng Safari, Safari có thể tự xoá bài làm sau 7 ngày dùng Safari mà không mở trang này. App đã thêm vào màn hình chính không bị xoá kiểu này.' })),
      h('p', { class: 'nhac' }, icon('alert_triangle', { co: 22 }),
        h('span', { text: 'App ở màn hình chính có chỗ lưu riêng: bài đã làm trong Safari không chuyển sang app. Nên thêm app trước khi em bắt đầu làm bài.' }))),

    h('section', { class: 'the bm-the' },
      h('h2', {}, icon('device_mobile'), ' Điện thoại Android (Chrome)'),
      h('ol', { class: 'ds-buoc' },
        buoc('Mở trang của app bằng Chrome.'),
        buoc('Bấm nút ', icon('dots_vertical', { co: 22 }), ' ở góc trên bên phải.'),
        buoc('Chọn ', h('strong', { text: 'Thêm vào màn hình chính' }), ' hoặc ', h('strong', { text: 'Cài đặt ứng dụng' }), '.'))),

    h('section', { class: 'the bm-the' },
      h('h2', {}, icon('lock'), ' Bài làm lưu ở đâu?'),
      h('p', { text: 'Bài làm chỉ lưu trong máy này (IndexedDB của trình duyệt). App không có tài khoản, không gửi bài đi đâu, không hỏi họ tên thật. Đổi máy hay xoá dữ liệu trình duyệt thì bài làm mất; muốn giữ, bấm "Xuất PDF tổng kết" ở trên hoặc "Lưu ảnh bài làm về máy" ở mỗi hoạt động.' }),
      thong_tin,
      h('div', { class: 'hang-nut' }, nut('Xin giữ dữ liệu lâu dài', {
        bieu_tuong: 'check', kieu: 'phu',
        on: async () => thongBao((await xinLuuBen()) ? 'Trình duyệt đã đồng ý giữ dữ liệu lâu dài.' : 'Trình duyệt chưa đồng ý. Hãy thêm app vào màn hình chính.'),
      }))),

    h('section', { class: 'the bm-the bm-nguy' },
      h('h2', {}, icon('trash'), ' Xoá bài làm'),
      h('p', { text: 'Dùng khi cho bạn khác mượn máy. Nên xuất PDF tổng kết trước khi xoá.' }),
      h('div', { class: 'hang-nut' }, nut_xoa)),

    h('footer', { class: 'bm-cuoi' }, hinhNhanVat('mai_mim_cuoi', 'bm-mai'), h('p', { class: 'nhac', text: `Sổ tay đạo diễn · ${PHIEN_BAN_APP}` })));
  return { el };
}
