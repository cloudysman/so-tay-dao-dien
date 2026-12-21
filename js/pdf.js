// Ghép các trang ảnh JPEG thành một tệp PDF khổ A4, mỗi trang là một ảnh phủ kín trang.
// Chữ đã vẽ sẵn trong ảnh nên PDF không cần nhúng phông tiếng Việt. Không dùng thư viện ngoài.
const A4 = [595.28, 841.89]; // đơn vị điểm (1/72 inch)
const ma = new TextEncoder();

// Chuỗi PDF dạng hex UTF-16BE có BOM, để tiêu đề tiếng Việt hiện đúng trong trình xem PDF.
function chuoiHex(s) {
  let hex = 'FEFF';
  for (let i = 0; i < s.length; i += 1) hex += s.charCodeAt(i).toString(16).padStart(4, '0').toUpperCase();
  return `<${hex}>`;
}

const ngayPdf = (d) => {
  const hai = (n) => String(n).padStart(2, '0');
  return `D:${d.getFullYear()}${hai(d.getMonth() + 1)}${hai(d.getDate())}${hai(d.getHours())}${hai(d.getMinutes())}${hai(d.getSeconds())}`;
};

// trang: [{ jpeg: Uint8Array, rong, cao }] (cỡ ảnh tính bằng điểm ảnh).
// thong_tin: { tieu_de, biet_danh, tom_tat } ghi vào phần thông tin của tệp (tom_tat: chuỗi JSON để gộp PDF cả lớp).
export function taoPdf(trang, { tieu_de = '', biet_danh = '', tom_tat = '' } = {}) {
  const phan = [];
  const vi_tri = [];
  let do_dai = 0;
  const them = (x) => {
    const b = typeof x === 'string' ? ma.encode(x) : x;
    phan.push(b);
    do_dai += b.length;
  };
  const moDoiTuong = (so) => {
    vi_tri[so] = do_dai;
    them(`${so} 0 obj\n`);
  };

  // Đối tượng 1: mục lục, 2: danh sách trang, 3: thông tin; trang thứ k dùng 3 đối tượng 4+3k, 5+3k, 6+3k.
  const soTrang = (k) => 4 + 3 * k;
  const [W, H] = A4;
  them('%PDF-1.4\n');
  them(new Uint8Array([0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a])); // dòng nhị phân: báo đây là tệp nhị phân
  moDoiTuong(1);
  them('<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
  moDoiTuong(2);
  them(`<< /Type /Pages /Kids [${trang.map((_, k) => `${soTrang(k)} 0 R`).join(' ')}] /Count ${trang.length} >>\nendobj\n`);
  moDoiTuong(3);
  them(`<< /Title ${chuoiHex(tieu_de)} /Producer ${chuoiHex('Sổ tay đạo diễn')} /SoTayBietDanh ${chuoiHex(biet_danh)}${tom_tat ? ` /SoTayTomTat ${chuoiHex(tom_tat)}` : ''} /CreationDate (${ngayPdf(new Date())}) >>\nendobj\n`);
  trang.forEach((t, k) => {
    const so = soTrang(k);
    moDoiTuong(so);
    them(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /Anh ${so + 2} 0 R >> >> /Contents ${so + 1} 0 R >>\nendobj\n`);
    const lenh = `q ${W} 0 0 ${H} 0 0 cm /Anh Do Q`;
    moDoiTuong(so + 1);
    them(`<< /Length ${lenh.length} >>\nstream\n${lenh}\nendstream\nendobj\n`);
    moDoiTuong(so + 2);
    them(`<< /Type /XObject /Subtype /Image /Width ${t.rong} /Height ${t.cao} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${t.jpeg.length} >>\nstream\n`);
    them(t.jpeg);
    them('\nendstream\nendobj\n');
  });

  const so_doi_tuong = soTrang(trang.length);
  const bat_dau_bang = do_dai;
  let bang = `xref\n0 ${so_doi_tuong}\n0000000000 65535 f \n`;
  for (let i = 1; i < so_doi_tuong; i += 1) bang += `${String(vi_tri[i]).padStart(10, '0')} 00000 n \n`;
  them(bang);
  them(`trailer\n<< /Size ${so_doi_tuong} /Root 1 0 R /Info 3 0 R >>\nstartxref\n${bat_dau_bang}\n%%EOF\n`);
  return new Blob(phan, { type: 'application/pdf' });
}

const giaiHex = (hex) => {
  let s = '';
  for (let i = hex.startsWith('FEFF') ? 4 : 0; i + 3 < hex.length; i += 4) s += String.fromCharCode(parseInt(hex.slice(i, i + 4), 16));
  return s;
};

// Đọc lại một PDF tổng kết do taoPdf tạo: biệt danh, tóm tắt, ảnh các trang (đúng thứ tự trang).
// Không phải PDF tổng kết của một bé (tệp khác, hoặc tệp đã gộp cả lớp) thì trả về null.
export function docPdfSoTay(buf) {
  const b = new Uint8Array(buf);
  const chu = new TextDecoder('latin1').decode(b); // mỗi byte một ký tự: vị trí trong chuỗi khớp vị trí byte
  if (!chu.startsWith('%PDF-')) return null;
  const ten = /\/SoTayBietDanh <([0-9A-F]*)>/.exec(chu);
  if (!ten || !giaiHex(ten[1])) return null;
  const tt = /\/SoTayTomTat <([0-9A-F]*)>/.exec(chu);
  let tom_tat = null;
  try {
    tom_tat = tt ? JSON.parse(giaiHex(tt[1])) : null;
  } catch {
    tom_tat = null;
  }
  const trang = [];
  const re = /\/Subtype \/Image \/Width (\d+) \/Height (\d+) [^>]*?\/Length (\d+) >>\nstream\n/g;
  let m = re.exec(chu);
  while (m) {
    const dau = m.index + m[0].length;
    const dai = Number(m[3]);
    if (dau + dai > b.length) return null;
    trang.push({ jpeg: b.slice(dau, dau + dai), rong: Number(m[1]), cao: Number(m[2]) });
    re.lastIndex = dau + dai;
    m = re.exec(chu);
  }
  return trang.length ? { biet_danh: giaiHex(ten[1]), tom_tat, trang } : null;
}
