// Nhiều bé dùng chung một máy: mỗi bé một kho bài riêng (db.js). Bé đầu tiên dùng kho có từ trước tới nay; máy một bé thì không ghi gì ở đây.
// Danh sách nằm ở localStorage vì phải biết là bé nào trước khi mở kho: { dang: mã bé đang dùng, ds: [{ ma, ten, avatar, cho }] }; cho: lúc
// đổi sang bé khác, bài của bé này còn chờ gửi cho thầy. Màn chọn bé ở screens/chon_be.js.
const KHOA = 'so_tay_cac_be';
const BE_DAU = '0';
export const NHIEU_BE = 4;

function doc() {
  try {
    const v = JSON.parse(localStorage.getItem(KHOA));
    const ds = v.ds.filter((x) => /^[0-9a-z]{1,8}$/.test(x.ma));
    if (ds.some((x) => x.ma === v.dang)) return { dang: v.dang, ds };
  } catch {
    // máy một bé, hoặc trình duyệt chặn lưu trữ
  }
  return { dang: BE_DAU, ds: [{ ma: BE_DAU }] };
}
function ghi(v) {
  try {
    if (v) localStorage.setItem(KHOA, JSON.stringify(v));
    else localStorage.removeItem(KHOA);
    return true;
  } catch {
    return false;
  }
}

// Bé đang dùng máy, không đổi cho tới khi app tải lại.
export const maBe = doc().dang;
export const tenKho = (ma) => `so_tay_dao_dien${ma === BE_DAU ? '' : `_${ma}`}`;

// Các bé trên máy này. ho_so: hồ sơ của bé đang dùng (bé mới thêm thì chưa có).
export const cacBe = (ho_so) => doc().ds.map((x) => (x.ma === maBe ? { ma: maBe, ten: ho_so?.biet_danh || '', avatar: ho_so?.avatar || '' } : x)).filter((x) => x.ten || x.ma === maBe);
export const nhieuBe = () => doc().ds.length > 1;
export const maMoi = () => Date.now().toString(36).slice(-8);

// Từ lần mở app sau, máy dùng kho của bé ma. toi: { ten, avatar, cho } của bé đang dùng, để hiện trong danh sách; bé chưa đặt tên thì bỏ khỏi
// danh sách. Trả về false khi máy không cho lưu.
export function chuyenSang(ma, toi) {
  const ds = doc().ds.map((x) => (x.ma === maBe ? { ma: maBe, ...toi } : x)).filter((x) => x.ten || x.ma === ma);
  return ghi({ dang: ma, ds: ds.some((x) => x.ma === ma) ? ds : [...ds, { ma }] });
}

// Bỏ bé đang dùng khỏi máy (bài đã xoá). Trả về true khi app phải tải lại để mở kho khác.
export function boBe() {
  const ds = doc().ds.filter((x) => x.ma !== maBe && x.ten);
  ghi(ds.length ? { dang: ds[0].ma, ds } : null);
  return ds.length > 0 || maBe !== BE_DAU;
}
