// Chụp tờ giấy bằng camera của máy tính. Điện thoại, máy tính bảng dùng thẳng máy ảnh của máy (photo.js chonAnh).
// Hình xem trước soi gương cho em dễ canh, ảnh lưu lại đúng chiều chữ. Bấm Chụp thì đếm 5 giây để em giơ tờ giấy lên.
import { h, nut, moLopPhu, thongBao } from './ui.js';
import { keu } from './am_thanh.js';

const DEM = 5;
const LOI = {
  NotAllowedError: 'Trình duyệt chưa cho dùng camera. Em bấm Chọn ảnh có sẵn, hoặc nhờ bố mẹ cho phép camera.',
  NotFoundError: 'Máy này không có camera. Em bấm Chọn ảnh có sẵn nhé.',
  NotReadableError: 'Camera đang dùng cho lớp học online. Em chụp sau giờ học, hoặc bấm Chọn ảnh có sẵn nhé.',
};

export const coWebcam = () => !!navigator.mediaDevices?.getUserMedia && matchMedia('(hover: hover) and (pointer: fine)').matches;

// Trả về canvas ảnh vừa chụp, hoặc null nếu em bấm Huỷ hay camera không mở được (đã báo cho em).
export function chupWebcam() {
  return new Promise((tra) => {
    let luong = null;
    let da_dong = false;
    let hen = 0;
    const video = h('video', { class: 'wc-hinh', playsInline: true, muted: true, autoplay: true });
    const so = h('p', { class: 'wc-so', hidden: true, role: 'status' });
    const dong = (kq = null) => {
      if (da_dong) return;
      da_dong = true;
      clearTimeout(hen);
      luong?.getTracks().forEach((tr) => tr.stop());
      lp.dong();
      tra(kq);
    };
    const lp = moLopPhu('cat-anh webcam', { nhan: 'Chụp bằng camera của máy tính', khi_roi_man: () => dong() });
    const chup = () => {
      const c = Object.assign(document.createElement('canvas'), { width: video.videoWidth, height: video.videoHeight });
      c.getContext('2d').drawImage(video, 0, 0);
      keu('lat');
      dong(c);
    };
    const demNguoc = (con) => {
      if (da_dong) return;
      if (!con) {
        chup();
        return;
      }
      so.hidden = false;
      so.textContent = String(con);
      keu('cham');
      hen = setTimeout(() => demNguoc(con - 1), 1000);
    };
    const nut_chup = nut(`Chụp sau ${DEM} giây`, { bieu_tuong: 'camera', kieu: 'chinh', lop: 'nut-to', on: () => {
      nut_chup.disabled = true;
      demNguoc(DEM);
    } });
    nut_chup.disabled = true;
    lp.el.append(
      h('div', { class: 'bv-dau' }, h('h2', { class: 'bv-tieu-de', text: 'Giơ tờ giấy trước camera' }), nut('Huỷ', { kieu: 'phu', on: () => dong() })),
      h('p', { class: 'ca-loi', text: 'Chỉ đưa tờ giấy vào khung, không để dính mặt em.' }),
      h('div', { class: 'ca-giua' }, video, so),
      h('div', { class: 'bv-cong-cu' }, nut_chup),
    );
    navigator.mediaDevices.getUserMedia({ audio: false, video: { width: { ideal: 1920 }, height: { ideal: 1080 }, facingMode: { ideal: 'environment' } } }).then((l) => {
      if (da_dong) { // em đã bấm Huỷ trong lúc trình duyệt hỏi quyền
        l.getTracks().forEach((tr) => tr.stop());
        return;
      }
      luong = l;
      video.srcObject = l;
      video.onloadedmetadata = () => { nut_chup.disabled = false; };
      video.play().catch(() => {});
    }, (e) => {
      if (da_dong) return;
      thongBao(LOI[e.name] || 'Chưa mở được camera. Em bấm Chọn ảnh có sẵn nhé.', { ms: 6000 });
      dong();
    });
  });
}
