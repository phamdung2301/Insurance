/**
 * Bảng giá phụ tùng THẬT để AI gợi ý giá bồi thường (dữ liệu tham khảo, READ-ONLY).
 *
 * Nguồn: nghiên cứu giá thị trường Việt Nam ngày 07/12/2026 (bảng Toyota Q1/2026,
 * Mytour 04/2024, DVN Mercedes 2018, XEtv, gara Oto Mỹ Đình, Gia Định, Nambin...).
 * Mỗi con số ghi kèm nguồn + ngày trong trường `source`. Chỉ 1 nguồn được xác minh
 * trực tiếp trong trình duyệt (bảng Toyota Q1/2026); các nguồn còn lại đọc qua
 * web index ngày 07/12/2026. Bảng Mercedes 2018 là đời W204 — dùng cho W205/W206
 * phải báo giá lại. Nhiều bảng đã cũ (Mytour 04/2024) — cần cộng trượt giá khi
 * áp cho xe đời 2022–2026.
 *
 * QUY TẮC TÍNH GIÁ (chốt 07/12/2026 — Huy):
 * - Giá 1 vết = giá thật của bộ phận trên ĐÚNG xe đó × % mức độ thiệt hại
 *   + tiền công/sơn thực tế.
 * - KHÔNG dùng hệ số nhân loại xe (×0,6 / ×2,5 / ×5 đã bỏ ngày 07/12/2026):
 *   giá phụ thuộc vào đúng dòng xe, đúng đời xe, hàng chính hãng hay thay thế,
 *   giá hãng hay giá gara. Cùng một bộ phận, mỗi xe có giá thật khác nhau.
 * - Mức độ CHÍNH LÀ phần trăm thiệt hại so với giá thay mới của bộ phận:
 *   Mức 1 ~20% (trầy xước, móp nhẹ), Mức 2 ~50% (móp sâu, nứt),
 *   Mức 3 = 100% (vỡ nát, thay mới hoàn toàn). AI không báo % lẻ — chọn mốc gần nhất.
 * - Ô giá = null nghĩa là KHÔNG có giá công khai — để trống, gắn cờ lấy báo giá
 *   theo VIN, KHÔNG được bịa số hay lấy giá xe khác nhân lên điền tạm.
 * - Mọi giá trong file chỉ là GIÁ GỢI Ý / THAM KHẢO. Giá chốt cuối do ADMIN quyết định.
 * - Giá hãng thường CHƯA gồm VAT 10% và công lắp; giá kính nhiều bảng ĐÃ gồm
 *   công + keo (xem trường `includes`) — tránh cộng trùng.
 * - CẢNH BÁO 2 số dễ dùng sai: "Tappi cửa sau Vios 8.040.000đ" là ốp nhựa mặt
 *   trong cửa, KHÔNG phải cánh cửa; "Lồng vè sau Camry 3.420.000đ" là lồng vè
 *   nhựa trong hốc bánh, KHÔNG phải tai xe ngoài.
 *
 * Đơn vị: VND, tính cho 1 cái / 1 bên / 1 cụm, trừ khi ghi khác.
 */

// Mức độ thiệt hại = phần trăm thiệt hại so với giá thay mới của bộ phận.
export const DAMAGE_LEVELS = {
  1: { percent: 0.2, label: 'Mức 1 – Nhẹ', description: 'Trầy xước, móp nhẹ: đánh bóng, gò nhẹ, sơn dặm.' },
  2: { percent: 0.5, label: 'Mức 2 – Vừa', description: 'Móp sâu, nứt: gò/nắn lớn + sơn toàn bộ chi tiết, thay linh kiện nhỏ.' },
  3: { percent: 1.0, label: 'Mức 3 – Nặng', description: 'Vỡ nát, biến dạng: thay mới hoàn toàn.' },
};

export const VAT_RATE = 0.1; // VAT 10% — giá hãng thường chưa gồm VAT.

// kind: 'genuine' = chính hãng mới | 'replacement' = hàng thay thế/OEM | 'used' = hàng tháo xe.
// includes: 'part-only' = chỉ giá phụ tùng | 'incl-labor-glue' = đã gồm công + keo.
// Giá null = không có giá công khai — lấy báo giá theo VIN, không bịa số.
export const PART_PRICES = {
  // ---- 1. Cản trước (vỏ cản, chưa sơn) ----
  frontBumper: {
    vios: { min: 1800000, max: 4000000, kind: 'genuine', includes: 'part-only', source: 'Toyota Q1/2026 (đăng 03/04/2026, verified live 07/12/2026)', note: 'Chưa gồm VAT 10% + công lắp 200–800k. Vios 2020 G chính hãng 3.500.000; Vios 2014–2015 hàng Malaysia 750.000.' },
    corollaCross: { min: 1800000, max: 4000000, kind: 'genuine', includes: 'part-only', source: 'Toyota Q1/2026 (khung chung Toyota, không tách riêng Cross)', note: 'Không có giá riêng công khai cho Cross — dùng khung chung Toyota.' },
    camry: { min: 2000000, max: 4000000, kind: 'replacement', includes: 'part-only', source: 'Mytour 04/2024', note: '2.000.000 là hàng thay thế Camry 2006–2010; 4.000.000 là khung chính hãng Q1/2026.' },
    mercedesC: { min: 19510000, max: 19510000, kind: 'genuine', includes: 'part-only', source: 'DVN/Muasamxe bảng Mercedes 2018 (W204)', note: 'Chưa sơn. Hàng tháo zin 2026 rao 5.000.000–12.000.000 (Facebook, chưa xác minh). Bảng 2018 đã cũ — báo giá lại cho W205/W206.' },
    bmw3: null, // Không tìm được giá chính hãng công khai tại VN — báo giá theo VIN.
    morning: { min: 690000, max: 690000, kind: 'genuine', includes: 'part-only', source: 'Mytour Kia 04/2024', note: 'Mức này thấp bất thường so với mặt bằng — dùng thận trọng, có thể chỉ là vỏ cản trần.' },
    i10: { min: 1500000, max: 3500000, kind: 'genuine', includes: 'part-only', source: 'Thanh Phong Auto, cập nhật T3/2026 (khung chung Hyundai Mobis)', note: 'Chưa sơn, chưa gồm VAT/công. Nguồn khác: 2.000.000–4.000.000.' },
  },

  // ---- 2. Cản sau (vỏ cản, chưa sơn) ----
  rearBumper: {
    vios: { min: 2600000, max: 2600000, kind: 'genuine', includes: 'part-only', source: 'Mytour Toyota 04/2024 (mục "Cản sau YARIS/ECHO/VIOS/LIMO CH")', note: '' },
    corollaCross: { min: 1800000, max: 4000000, kind: 'genuine', includes: 'part-only', source: 'Toyota Q1/2026 (khung chung, không tách cản sau)', note: 'Không có giá riêng công khai — dùng khung chung Toyota.' },
    camry: { min: 1800000, max: 4000000, kind: 'genuine', includes: 'part-only', source: 'Toyota Q1/2026 (khung chung, không tách cản sau)', note: 'Không có giá riêng công khai — dùng khung chung Toyota.' },
    mercedesC: { min: 21136000, max: 21136000, kind: 'genuine', includes: 'part-only', source: 'DVN bảng Mercedes 2018 (W204)', note: 'Chưa sơn. Bảng 2018 đã cũ — báo giá lại cho W205/W206.' },
    bmw3: null, // Không tìm được giá công khai tại VN — báo giá theo VIN.
    morning: { min: 923739, max: 923739, kind: 'replacement', includes: 'part-only', source: 'Vietparts', note: 'Không rõ đời xe Morning cụ thể — dùng thận trọng.' },
    i10: { min: 1375000, max: 1512500, kind: 'replacement', includes: 'part-only', source: 'Vietparts (i10 2017)', note: '5 cửa 1.375.000; 5 cửa không cảm biến 1.512.500; 4 cửa 1.443.750.' },
  },

  // ---- 3. Đèn pha — cụm đèn trước (1 bên) ----
  headlight: {
    vios: {
      halogen: { min: 2250000, max: 3650000, kind: 'genuine', includes: 'part-only', source: 'Shopoto Vios + Mytour 04/2024', note: 'Vios 2019 (không bi) 2.250.000; Vios 2020 G 3.550.000; Vios 2017 CH 3.650.000.' },
      led: { min: 3500000, max: 15000000, kind: 'genuine', includes: 'part-only', source: 'Toyota Q1/2026 (khung chung: halogen từ 3,5tr, LED matrix tới trên 15tr)', note: 'Vios đời mới dùng LED theo xe — không tách giá riêng.' },
    },
    corollaCross: {
      halogen: { min: 5500000, max: 5500000, kind: 'genuine', includes: 'part-only', source: 'Techrum ~2021 (bản G)', note: '' },
      led: { min: 12000000, max: 12000000, kind: 'genuine', includes: 'part-only', source: 'Techrum ~2021 (bản HV Hybrid)', note: 'Ngoại lệ: vỏ đèn pha trái (không bóng) trong 1 báo giá bảo hiểm >33tr — chỉ là giá vỏ trong báo giá sửa chữa, KHÔNG dùng làm giá cụm chuẩn.' },
    },
    camry: {
      halogen: { min: 2100000, max: 2100000, kind: 'genuine', includes: 'part-only', source: 'Mytour 04/2024 (Camry 2005)', note: 'Đời cũ.' },
      led: { min: 22940000, max: 22940000, kind: 'genuine', includes: 'part-only', source: 'xe5s.vn (Camry 2022, mới 100%, 1 bên)', note: 'Khung Q1/2026: LED matrix tới trên 15.000.000.' },
    },
    mercedesC: {
      led: { min: 47128000, max: 47128000, kind: 'genuine', includes: 'part-only', source: 'DVN bảng Mercedes 2018 (W204, 1 cái)', note: 'Đời W204 dùng Xenon/Halogen (không tách giá trong bảng 2018). Hàng tháo zin W205 ~14.000.000 (1 người bán, C200 Exclusive 2020, 28/06/2026).' },
    },
    bmw3: {
      led: { min: 65000000, max: 65000000, kind: 'genuine', includes: 'part-only', source: 'xe5s.vn (đèn pha laser G20, tin rao 11/06/2026, 1 tin duy nhất)', note: 'Độ tin cậy thấp, chỉ để tham khảo biên. Giá mới chính hãng: không tìm được — báo giá theo VIN.' },
    },
    morning: {
      halogen: { min: 800000, max: 1350000, kind: 'replacement', includes: 'part-only', source: 'xe5s.vn (Morning 2011–2017: 1.350.000; Morning 2010 ~800.000/cái)', note: 'Bản cao GT-Line/X-Line dùng halogen projector + LED ban ngày — không tách giá LED riêng.' },
    },
    i10: null, // Đèn pha i10 chính hãng Mobis: shop không niêm yết giá, chỉ báo qua điện thoại. Hàng Đài Loan TYC/Depo: không niêm yết giá.
  },

  // ---- 4. Đèn hậu — cụm đèn sau (1 bên) ----
  taillight: {
    vios: { min: 1200000, max: 1900000, kind: 'genuine', includes: 'part-only', source: 'Mytour 04/2024 + xe5s.vn', note: '1.200.000 là hàng thay thế (2015 LH); 1.900.000 là chính hãng (2018 LH). TYC Đài Loan 2009–2012: 1.050.000.' },
    corollaCross: null, // Chỉ có giá đèn cốp 2024 (4.070.000, cụm đèn trong nắp cốp — KHÔNG phải đèn hậu ngoài thân xe). Đèn hậu ngoài: không có giá riêng công khai.
    camry: { min: 2100000, max: 2100000, kind: 'genuine', includes: 'part-only', source: 'Mytour 04/2024 (Camry 2013–2016)', note: '' },
    mercedesC: { min: 9573000, max: 9573000, kind: 'genuine', includes: 'part-only', source: 'DVN bảng Mercedes 2018 (đèn hậu xi-nhan LED, W204, 1 cái)', note: '' },
    bmw3: { min: 6800000, max: 6800000, kind: 'used', includes: 'part-only', source: 'Facebook nhóm phụ tùng BMW (320i 2014 tháo zin, 1 bên, 20/09/2026)', note: 'Hàng tháo xe — không phải hàng mới. Giá mới chính hãng: không tìm được.' },
    morning: null, // Không có giá trực tiếp công khai. Tham khảo yếu: 850.000–1.400.000 (độ tin cậy thấp) — không điền số ước lượng.
    i10: null, // Không có giá trực tiếp công khai. Tham khảo yếu: đèn hậu i10 2016 người bán báo ~850.000 — độ tin cậy thấp, không điền số ước lượng.
  },

  // ---- 5. Kính chắn gió trước (kính lái) ----
  windshield: {
    vios: {
      replacement: { min: 1500000, max: 2000000, kind: 'replacement', includes: 'part-only', source: 'Thaykinh (kính thường)', note: 'Trọn gói gara 3.000.000–5.000.000; MNS từ 2.800.000 đã gồm công + keo.' },
      genuine: { min: 4500000, max: 10000000, kind: 'genuine', includes: 'part-only', source: 'Thaykinh (từ 4.500.000) + XEtv 17/09/2026 (7.000.000–10.000.000 chính hãng/đại lý)', note: '' },
    },
    corollaCross: {
      genuine: { min: 6000000, max: 6000000, kind: 'genuine', includes: 'part-only', source: 'Dragon Auto 2025 (từ 6.000.000, chỉ giá kính)', note: '' },
    },
    camry: {
      genuine: { min: 8000000, max: 15000000, kind: 'genuine', includes: 'part-only', source: 'XEtv 17/09/2026 (sedan hạng D, tùy năm/xuất xứ)', note: 'Chưa rõ gồm công hay không — XEtv ghi là chi phí vật tư/kính. Có ADAS thì + hiệu chỉnh 1–3tr.' },
    },
    mercedesC: {
      genuine: { min: 13025000, max: 13025000, kind: 'genuine', includes: 'part-only', source: 'DVN bảng Mercedes 2018 (CH mới, W204, chỉ kính)', note: 'Kính zin thay tận nơi có HUD 8.000.000–12.000.000 đã gồm công + keo (Thaykinh).' },
    },
    bmw3: null, // Không có giá riêng công khai tại VN — báo giá theo VIN.
    morning: {
      replacement: { min: 1000000, max: 1300000, kind: 'replacement', includes: 'part-only', source: 'VinaWash (giá kính)', note: 'OEM 1.700.000–2.200.000; trọn gói 2.000.000–4.000.000 (đã gồm kính + công + keo).' },
    },
    i10: {
      replacement: { min: 1200000, max: 1400000, kind: 'replacement', includes: 'part-only', source: 'VinaWash (giá kính)', note: 'Trọn gói 2.000.000–4.000.000 (đã gồm kính + công + keo, nhóm xe giá rẻ).' },
    },
  },

  // ---- 6. Cánh cửa sau (vỏ cửa thép, chưa sơn — 1 cánh) ----
  rearDoor: {
    vios: null, // Không tìm được giá vỏ cửa sau công khai tại VN — báo giá theo VIN. KHÔNG dùng giá tappi 8.040.000đ (ốp nhựa trong cửa) làm giá cửa.
    corollaCross: null, // Như Vios — báo giá theo VIN.
    camry: null, // Thành Dũng bán "Cánh cửa sau Camry ACV51 2019, Toyota OEM, Đài Loan" nhưng KHÔNG niêm yết giá — báo giá theo VIN.
    mercedesC: { min: 31081000, max: 31081000, kind: 'genuine', includes: 'part-only', source: 'DVN bảng Mercedes 2018 (CH mới, W204, chưa sơn)', note: '' },
    bmw3: null, // Không tìm được giá công khai tại VN — báo giá theo VIN.
    morning: { min: 2900000, max: 2900000, kind: 'replacement', includes: 'part-only', source: 'sbig.vn (Hyundai OEM, Đài Loan, mã 77004G6000; tổng hợp 03/02/2026)', note: '' },
    i10: { min: 3400000, max: 3400000, kind: 'replacement', includes: 'part-only', source: 'Oto8s (tin rao 24/04/2023, 1 người bán)', note: '' },
  },

  // ---- 7. Tai xe sau (vè sau / dè sau — vỏ hông sau, 1 bên) ----
  rearFender: {
    vios: null, // Không tìm được giá vỏ hông sau công khai. Thực tế bồi thường thường duyệt gò + sơn thay vì thay mới tấm hông hàn liền thân.
    corollaCross: null, // Như Vios.
    camry: null, // "Lồng vè sau Camry 2010 — 3.420.000đ" là lồng vè nhựa trong hốc bánh, KHÔNG phải vỏ hông ngoài — không dùng.
    mercedesC: null, // Không có giá tai sau; chỉ có tai xe TRƯỚC mộc 13.660.000 (CH, W204, 2018) làm mốc độ lớn — không phải giá tai sau.
    bmw3: null, // Không tìm được — báo giá theo VIN.
    morning: null, // Không tìm được giá vỏ hông sau — gò + sơn tai xe 500.000–700.000 (xem PAINT_LABOR).
    i10: { min: 4300000, max: 4300000, kind: 'replacement', includes: 'part-only', source: 'Oto8s (hông ngoài sau phải, tin rao 23/04/2023, 1 người bán)', note: 'Điểm dữ liệu duy nhất cho tấm hông sau.' },
  },

  // ---- 8. Loa cửa (loa cánh cửa, 1 cái — trừ khi ghi /cặp) ----
  doorSpeaker: {
    vios: { min: 342000, max: 342000, kind: 'replacement', includes: 'part-only', source: 'Shopee (loa RS 6" thay loa zin)', note: 'Loa zin tháo xe/thanh lý ~350.000/cặp – ~500.000/cặp. Loa zin mới chính hãng Toyota: không có giá niêm yết công khai.' },
    corollaCross: { min: 342000, max: 342000, kind: 'replacement', includes: 'part-only', source: 'Shopee (loa RS 6" thay loa zin, dùng chung)', note: 'Loa zin mới chính hãng: không có giá niêm yết công khai.' },
    camry: { min: 342000, max: 342000, kind: 'replacement', includes: 'part-only', source: 'Shopee (loa RS 6" thay loa zin, dùng chung)', note: 'Loa zin mới chính hãng: không có giá niêm yết công khai.' },
    mercedesC: { min: 580000, max: 1400000, kind: 'used', includes: 'part-only', source: 'Autocarclub (loa Harman Kardon 4" tháo BMW 580.000/cái) + Lazada (HK Logic7 820.000–1.400.000)', note: 'Loa zin mới Burmester (C-Class 13 loa/590W): không có giá lẻ công khai tại VN — hàng tháo xe chỉ để tham khảo.' },
    bmw3: { min: 580000, max: 1400000, kind: 'used', includes: 'part-only', source: 'Autocarclub + Lazada (loa Harman Kardon tháo xe)', note: 'Loa zin mới Harman Kardon: không có giá lẻ công khai tại VN — báo giá theo VIN.' },
    morning: { min: 342000, max: 342000, kind: 'replacement', includes: 'part-only', source: 'Shopee (loa RS 6", dùng chung cho Morning/i10/Vios)', note: 'Loa zin Morning/i10 là loa 6,5" 25W màng giấy.' },
    i10: { min: 342000, max: 342000, kind: 'replacement', includes: 'part-only', source: 'Shopee (loa RS 6", dùng chung cho Morning/i10/Vios)', note: '' },
  },
};

// Giá sơn / gò / công lắp riêng (cộng thêm khi thay vỏ chưa sơn).
// Sơn cản/cửa/tai xe bán ở dạng chưa sơn — phải cộng tiền sơn riêng.
export const PAINT_LABOR = {
  paintBumper: {
    regular: { min: 800000, max: 1200000, source: 'Gia Định (hạng B–C); Oto Mỹ Đình (sedan 800.000–1.000.000)' },
    luxury: { min: 1800000, max: 3000000, source: 'Gia Định (xe sang)' },
    cheap: { min: 600000, max: 800000, source: 'Gia Định (hạng A)' },
  },
  paintRearDoor: {
    regular: { min: 800000, max: 900000, source: 'Oto Mỹ Đình (sedan/hatch)' },
    luxury: { min: 1200000, max: 2000000, source: '1CAR Gara (chung các dòng, chưa tách riêng xe sang)' },
    cheap: { min: 800000, max: 800000, source: 'Oto Mỹ Đình (i10 hatch)' },
  },
  paintRearFender: {
    regular: { min: 500000, max: 700000, source: 'Oto Mỹ Đình (tai xe sedan/hatch)' },
    luxury: null, // Không tách riêng — dùng biên trên xe thường khi chưa có số.
    cheap: { min: 500000, max: 500000, source: 'Oto Mỹ Đình (tai xe i10 hatch)' },
  },
  dentRepairPerPanel: { min: 200000, max: 800000, source: 'Nambin (gò móp nhỏ); gò hàn nặng 300.000–1.500.000 (AimCarPro)' },
  installLaborToyota: { min: 200000, max: 800000, source: 'Toyota Q1/2026 (công lắp/hạng mục, chưa VAT)' },
  windshieldLabor: { min: 500000, max: 800000, source: 'Oto Mỹ Đình (xe 4–5 chỗ, chưa kính/vật tư)', note: 'Nhiều bảng kính ĐÃ gồm công + keo — đừng cộng trùng.' },
  adasCalibration: { min: 1000000, max: 3000000, source: 'XEtv 17/09/2026 (tùy hãng/đại lý; xe sang phải làm tại đại lý)' },
  speakerInstall: { min: 300000, max: 1000000, source: 'Carboss (tùy phức tạp, có thể gồm cách âm)' },
};

/**
 * Tính giá gợi ý cho 1 vết thiệt hại.
 *
 * @param {object} args
 * @param {number} args.partMin - giá thật thấp nhất của bộ phận trên đúng xe đó.
 * @param {number} args.partMax - giá thật cao nhất của bộ phận trên đúng xe đó.
 * @param {number} args.level - mức độ 1/2/3 (tỉ lệ thiệt hại 20%/50%/100%).
 * @param {number} [args.paint=0] - tiền sơn thực tế (lấy từ PAINT_LABOR).
 * @param {number} [args.labor=0] - tiền công lắp thực tế.
 * @returns {{ parts: number, paint: number, labor: number, total: number }}
 *   parts = giá giữa khoảng × % mức độ; total = parts + paint + labor.
 *   Đây chỉ là GIÁ GỢI Ý — ADMIN chốt giá cuối. Chưa tra được giá thật
 *   (partMin/partMax là null) thì KHÔNG gọi hàm này — để trống, gắn cờ lấy báo giá theo VIN.
 */
export function suggestPartPrice({ partMin, partMax, level, paint = 0, labor = 0 }) {
  const percent = DAMAGE_LEVELS[level]?.percent;
  if (partMin == null || partMax == null || percent == null) return null;
  const parts = Math.round(((partMin + partMax) / 2) * percent);
  return { parts, paint, labor, total: parts + paint + labor };
}

// Tên hiển thị cho form (khớp với tên bộ phận trong form bồi thường).
export const PART_LABELS = {
  frontBumper: 'Cản trước',
  rearBumper: 'Cản sau',
  headlight: 'Đèn pha',
  taillight: 'Đèn hậu',
  windshield: 'Kính chắn gió trước',
  rearDoor: 'Cánh cửa sau',
  rearFender: 'Tai xe sau',
  doorSpeaker: 'Loa cửa',
};

export const MODEL_LABELS = {
  vios: 'Toyota Vios',
  corollaCross: 'Toyota Corolla Cross',
  camry: 'Toyota Camry',
  mercedesC: 'Mercedes C-Class (C200/C300)',
  bmw3: 'BMW 3 Series (320i/330i)',
  morning: 'Kia Morning',
  i10: 'Hyundai Grand i10',
};
