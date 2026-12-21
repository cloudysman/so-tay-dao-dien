// Ảnh thu nhỏ của một tranh vẽ, ảnh chụp, để gửi cho thầy khi người lớn bật Nộp kết quả cho thầy (xem nop_ket_qua.js).
// Vẽ lại lên canvas nền trắng, cạnh dài tối đa 720 px, rồi xuất JPEG chất lượng 0,6. Vì vẽ lại qua canvas nên ảnh gửi đi
// không còn thông tin EXIF của máy ảnh (vị trí, giờ chụp, tên máy). Ảnh còn lớn quá TOI_DA_ANH thì xuất lại nhỏ hơn.

// Ký tự base64 tối đa của một ảnh (máy chủ nhận tối đa 200 KB, xem may_chu_lop/lib/kiem_du_lieu.js).
export const TOI_DA_ANH = 190 * 1024;
const CAC_CO = [[720, 0.6], [720, 0.45], [560, 0.45]]; // [cạnh dài tối đa, chất lượng JPEG], thử lần lượt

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
    return await new Promise((ok) => c.toBlob(ok, 'image/jpeg', chat_luong));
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

// Ảnh thu nhỏ (JPEG dạng base64) của blob, hoặc null nếu không giải mã được hay vẫn quá lớn.
export async function anhNho(blob) {
  let img;
  try {
    img = await giaiMa(blob);
  } catch {
    return null;
  }
  for (const [canh, chat_luong] of CAC_CO) {
    const jpeg = await veNho(img, canh, chat_luong);
    if (!jpeg) return null;
    const chu = await base64(jpeg);
    if (chu.length <= TOI_DA_ANH) return chu;
  }
  return null;
}
