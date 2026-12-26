// Ảnh thu nhỏ của một tranh vẽ, ảnh chụp, để gửi cho thầy khi người lớn bật Nộp kết quả cho thầy (xem nop_ket_qua.js).
// Vẽ lại lên canvas nền trắng, cạnh dài tối đa 720 px, rồi xuất JPEG chất lượng 0,6. Ảnh của bài về nhà (khoá có
// .ve_nha.) chụp cả tờ giấy nên giữ cạnh dài 1280 px, chất lượng 0,72: chữ cao 5 mm trên giấy A4 còn khoảng 21 px, thầy
// đọc được. Vì vẽ lại qua canvas nên ảnh gửi đi không còn thông tin EXIF của máy ảnh (vị trí, giờ chụp, tên máy).
// Ảnh còn lớn quá mức cho phép thì xuất lại nhỏ hơn.
import { raBlob } from './photo.js';

// Với mỗi loại ảnh: số ký tự base64 tối đa (máy chủ nhận tối đa 200 KB, ảnh bài về nhà 400 KB, xem
// may_chu_lop/lib/kiem_du_lieu.js) và các cỡ thử lần lượt [cạnh dài tối đa, chất lượng JPEG].
const ANH_THUONG = { toi_da: 190 * 1024, cac_co: [[720, 0.6], [720, 0.45], [560, 0.45]] };
const ANH_BAI_VE_NHA = { toi_da: 380 * 1024, cac_co: [[1280, 0.72], [1280, 0.6], [1280, 0.45], [960, 0.45]] };

async function giaiMa(blob) {
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    return img;
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function veNho(img, canh, chat_luong) {
  const tl = Math.min(1, canh / Math.max(img.naturalWidth, img.naturalHeight));
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(img.naturalWidth * tl));
  c.height = Math.max(1, Math.round(img.naturalHeight * tl));
  try {
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(img, 0, 0, c.width, c.height);
    return await raBlob(c, 'image/jpeg', chat_luong);
  } finally {
    // Safari giới hạn tổng bộ nhớ canvas: trả lại ngay, không chờ dọn rác.
    c.width = 0;
    c.height = 0;
  }
}

async function base64(blob) {
  const b = new Uint8Array(await blob.arrayBuffer());
  let chu = '';
  for (let i = 0; i < b.length; i += 0x8000) chu += String.fromCharCode(...b.subarray(i, i + 0x8000));
  return btoa(chu);
}

// Ảnh thu nhỏ (JPEG dạng base64) của blob, hoặc null nếu không giải mã được hay vẫn quá lớn. khoa: khoá của ảnh.
export async function anhNho(blob, khoa = '') {
  const { toi_da, cac_co } = khoa.includes('.ve_nha.') ? ANH_BAI_VE_NHA : ANH_THUONG;
  let img;
  try {
    img = await giaiMa(blob);
  } catch {
    return null;
  }
  for (const [canh, chat_luong] of cac_co) {
    const jpeg = await veNho(img, canh, chat_luong);
    if (!jpeg) return null;
    const chu = await base64(jpeg);
    if (chu.length <= toi_da) return chu;
  }
  return null;
}
