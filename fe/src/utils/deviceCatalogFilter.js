/**
 * Tiện ích phân loại & lọc Linh kiện / Gói dịch vụ / Gợi ý lỗi theo đúng Loại Thiết Bị & Hãng Máy.
 * Giúp Kỹ thuật viên, Admin và Khách hàng chọn đúng linh kiện của Điện thoại, Laptop, Tablet, PC, Smartwatch.
 */

export const normalizeCatalogText = (str = '') =>
  String(str)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();

export const DEVICE_TYPE_LABELS = {
  phone: 'Điện thoại',
  laptop: 'Laptop / MacBook',
  tablet: 'Máy tính bảng',
  pc: 'PC / Máy bàn',
  watch: 'Smartwatch',
  audio: 'Âm thanh / Phụ kiện',
};

const BRAND_TOKENS = [
  'apple', 'iphone', 'ipad', 'macbook', 'samsung', 'galaxy', 'xiaomi', 'redmi', 'poco',
  'oppo', 'vivo', 'realme', 'dell', 'xps', 'latitude', 'inspiron', 'asus', 'rog', 'tuf',
  'hp', 'lenovo', 'thinkpad', 'ideapad', 'acer', 'nitro', 'msi', 'sony', 'motorola',
  'pixel', 'huawei', 'honor', 'garmin',
];

const SHORT_WORD_TOKENS = new Set([
  'hp', 'pc', 'msi', 'rog', 'tuf', 'tab', 'ic', 'ssd', 'hdd', 'ram', 'psu', 'mic', 'loa', 'pin',
]);

const hasCue = (norm, cue) => {
  if (SHORT_WORD_TOKENS.has(cue)) {
    return new RegExp(`(^|[^a-z0-9])${cue}($|[^a-z0-9])`).test(norm);
  }
  return norm.includes(cue);
};

const LAPTOP_CUES = [
  'laptop', 'macbook', 'dell', 'xps', 'latitude', 'inspiron', 'vostro', 'asus', 'rog',
  'tuf', 'zenbook', 'vivobook', 'zephyrus', 'lenovo', 'thinkpad', 'ideapad', 'legion',
  'hp', 'pavilion', 'envy', 'spectre', 'omen', 'acer', 'nitro', 'aspire', 'predator', 'msi',
  'ban phim laptop', 'ban phim co / chiclet', 'ban le', 'macos', 'trackpad', 'touchpad',
  'man hinh laptop', 'pin laptop',
];

const PC_CUES = [
  'pc gaming', 'pc', 'may ban', 'workstation', 'desktop', 'hdd / ssd',
  'nguon psu', 'bo nguon', 'card man hinh', 'vga', 'mainboard pc', 'tan nhiet nuoc',
];

const EXPLICIT_PHONE_CUES = [
  'iphone', 'dien thoai', 'smartphone', 'galaxy s', 'galaxy a', 'galaxy z',
  's22', 's23', 's24', 's25', 's26', 'kinh cuong luc', 'faceid',
  'truedepth', 'hut am dien thoai', 'tiem can iphone', 'camera sau iphone', 'pmic iphone',
  'chan sac iphone', 'bo sac type-c samsung', 'thay pin test',
];

const PHONE_BRAND_ONLY_CUES = [
  'samsung', 'xiaomi', 'redmi', 'poco', 'oppo', 'vivo', 'realme', 'pixel', 'motorola', 'honor',
];

const TABLET_CUES = ['ipad', 'tablet', 'may tinh bang', 'tab s', 'tab p', 'tab a', 'galaxy tab', 'xiaomi pad', 'surface'];
const WATCH_CUES = ['apple watch', 'galaxy watch', 'smartwatch', 'dong ho thong minh', 'dong ho', 'garmin', 'mi band', 'huawei watch'];
const AUDIO_CUES = ['airpods', 'tai nghe', 'earbuds', 'loa bluetooth', 'headphone'];
const MULTI_DEVICE_CUES = ['dung chung', 'da thiet bi', 'universal'];

export const DEVICE_FILTER_OPTIONS = [
  { id: 'all', label: 'Mọi thiết bị' },
  { id: 'phone', label: DEVICE_TYPE_LABELS.phone },
  { id: 'laptop', label: DEVICE_TYPE_LABELS.laptop },
  { id: 'tablet', label: DEVICE_TYPE_LABELS.tablet },
  { id: 'pc', label: DEVICE_TYPE_LABELS.pc },
  { id: 'watch', label: DEVICE_TYPE_LABELS.watch },
  { id: 'audio', label: DEVICE_TYPE_LABELS.audio },
];

export const PART_CATEGORY_OPTIONS = [
  { id: 'all', label: 'Tất cả nhóm' },
  { id: 'screen', label: 'Màn hình & Kính' },
  { id: 'battery', label: 'Pin' },
  { id: 'charger', label: 'Sạc & Cáp' },
  { id: 'camera_audio', label: 'Camera / Loa / Cảm biến' },
  { id: 'cooling_case', label: 'Tản nhiệt / Phím / Vỏ' },
  { id: 'ic_software', label: 'Main / IC / Phần mềm' },
];

const DEVICE_PART_CATEGORY_LABELS = {
  phone: [
    { id: 'all', label: 'Tất cả nhóm' },
    { id: 'screen', label: 'Màn hình & Ép kính' },
    { id: 'battery', label: 'Pin điện thoại' },
    { id: 'charger', label: 'Cáp & Chân sạc' },
    { id: 'camera_audio', label: 'Camera / Loa / FaceID' },
    { id: 'cooling_case', label: 'Vệ sinh / Vỏ máy' },
    { id: 'ic_software', label: 'IC nguồn / Mainboard' },
  ],
  laptop: [
    { id: 'all', label: 'Tất cả nhóm' },
    { id: 'screen', label: 'Màn hình Laptop' },
    { id: 'battery', label: 'Pin Laptop' },
    { id: 'cooling_case', label: 'Bàn phím / Quạt / Tản nhiệt' },
    { id: 'ic_software', label: 'OS / Cứu dữ liệu / Main' },
    { id: 'charger', label: 'Sạc Laptop' },
  ],
  pc: [
    { id: 'all', label: 'Tất cả nhóm' },
    { id: 'cooling_case', label: 'Tản nhiệt / Vệ sinh PC' },
    { id: 'ic_software', label: 'Windows / Cứu dữ liệu / Nguồn' },
  ],
  tablet: [
    { id: 'all', label: 'Tất cả nhóm' },
    { id: 'screen', label: 'Màn hình & Ép kính' },
    { id: 'battery', label: 'Pin Tablet' },
    { id: 'charger', label: 'Cáp & Cổng sạc' },
    { id: 'camera_audio', label: 'Camera / Loa' },
    { id: 'ic_software', label: 'Bo mạch & IC' },
  ],
  watch: [
    { id: 'all', label: 'Tất cả nhóm' },
    { id: 'screen', label: 'Mặt kính / Màn hình' },
    { id: 'battery', label: 'Pin đồng hồ' },
    { id: 'charger', label: 'Đế sạc từ tính' },
    { id: 'ic_software', label: 'Bo mạch / Chống nước' },
  ],
  audio: [
    { id: 'all', label: 'Tất cả nhóm' },
    { id: 'battery', label: 'Pin tai nghe / Hộp sạc' },
    { id: 'camera_audio', label: 'Màng loa / Mic' },
    { id: 'charger', label: 'Sạc / Kết nối' },
    { id: 'ic_software', label: 'Bo mạch Bluetooth' },
  ],
};

const CATEGORY_BRAND_PREFERENCE = {
  phone: ['apple', 'samsung', 'xiaomi', 'oppo', 'vivo', 'sony'],
  laptop: ['apple', 'dell', 'asus', 'hp', 'lenovo', 'acer', 'msi'],
  tablet: ['apple', 'samsung', 'xiaomi', 'lenovo', 'huawei'],
  pc: ['dell', 'asus', 'hp', 'lenovo', 'acer', 'msi'],
  watch: ['apple', 'samsung', 'xiaomi', 'garmin', 'huawei'],
  audio: ['apple', 'samsung', 'sony', 'xiaomi'],
};

const SUGGESTED_ISSUES_BY_TYPE = {
  phone: [
    'Vỡ kính / Lỗi cảm ứng màn hình',
    'Pin chai, tụt pin nhanh hoặc phồng pin',
    'Không lên nguồn / Treo logo',
    'Hỏng chân sạc / Không nhận sạc',
    'Rơi xuống nước / Chập mạch cần hút ẩm',
    'Loa rè, mic nhỏ hoặc camera mờ rung',
    'Lỗi Face ID / Mất vân tay / Sóng Wifi yếu',
  ],
  laptop: [
    'Máy quá nóng / Quạt kêu to — Vệ sinh tra keo',
    'Pin chai / Sập nguồn khi rút sạc',
    'Bàn phím kẹt, liệt phím / Lỗi trackpad',
    'Màn hình sọc, tối, vỡ / Gãy bản lề vỏ máy',
    'Máy chạy chậm — Cài Windows/macOS hoặc nâng cấp SSD/RAM',
    'Không lên nguồn / Đổ nước vào bàn phím',
  ],
  tablet: [
    'Vỡ kính / Liệt hoặc loạn cảm ứng màn hình',
    'Pin chai sụt nhanh / Sạc không vào',
    'Không lên nguồn / Treo logo khởi động',
    'Mất loa / Hỏng mic hoặc camera',
    'Wifi / Bluetooth yếu, chập chờn',
  ],
  pc: [
    'Không lên nguồn / Sập đột ngột khi tải nặng',
    'Máy nóng / Bụi bẩn — Vệ sinh PC & tra keo tản nhiệt',
    'Cài lại Windows / Phần mềm văn phòng bản quyền',
    'Cứu dữ liệu ổ cứng HDD / SSD hoặc nâng cấp SSD/RAM',
    'Không xuất hình / Kêu bíp RAM, VGA',
  ],
  watch: [
    'Vỡ kính / Xước hoặc đơ cảm ứng mặt đồng hồ',
    'Pin tụt nhanh, phồng pin đội màn hình',
    'Sạc không vào / Lỗi đế sạc từ tính',
    'Vào nước / Hấp hơi mặt kính',
  ],
  audio: [
    'Pin tai nghe tụt nhanh, sạc không đầy hộp',
    'Một bên tai mất tiếng hoặc rè nhỏ',
    'Lỗi kết nối Bluetooth / Mic đàm thoại không thu',
  ],
};

const MODEL_SUGGESTIONS_MAP = {
  phone: {
    apple: ['iPhone 15 Pro Max', 'iPhone 15 Pro', 'iPhone 14 Pro Max', 'iPhone 13 Pro Max', 'iPhone 12', 'iPhone 11'],
    samsung: ['Galaxy S24 Ultra', 'Galaxy S23 Ultra', 'Galaxy Z Fold 5', 'Galaxy Z Flip 5', 'Galaxy A54 5G'],
    xiaomi: ['Xiaomi 14 Ultra', 'Xiaomi 13 Pro', 'Redmi Note 13 Pro+', 'POCO X6 Pro'],
    oppo: ['OPPO Find X7 Ultra', 'OPPO Reno 11 Pro', 'OPPO Find N3 Flip', 'OPPO A78'],
    vivo: ['Vivo X100 Pro', 'Vivo V29 5G', 'Vivo Y36'],
    sony: ['Sony Xperia 1 V', 'Sony Xperia 5 V'],
    default: ['iPhone 15 Pro Max', 'Galaxy S24 Ultra', 'iPhone 14 Pro', 'Xiaomi 13 Pro', 'iPhone 13'],
  },
  laptop: {
    apple: ['MacBook Air M2', 'MacBook Pro 14" M3', 'MacBook Air M1', 'MacBook Pro 16"'],
    dell: ['Dell XPS 15 9530', 'Dell XPS 13 Plus', 'Dell Inspiron 5510', 'Dell Latitude 7420'],
    asus: ['Asus TUF Gaming F15', 'Asus ROG Zephyrus G14', 'Asus ZenBook 14 OLED', 'Asus VivoBook 15'],
    hp: ['HP Envy 16', 'HP Pavilion 15', 'HP Spectre x360', 'HP Omen 16'],
    lenovo: ['ThinkPad X1 Carbon', 'Lenovo Legion 5 Pro', 'IdeaPad Slim 5', 'ThinkBook 14'],
    default: ['MacBook Air M2', 'Dell XPS 15', 'Asus TUF Gaming F15', 'ThinkPad X1 Carbon', 'HP Envy 16'],
  },
  tablet: {
    apple: ['iPad Pro 11 M2', 'iPad Air 5 M1', 'iPad Gen 10', 'iPad Mini 6'],
    samsung: ['Galaxy Tab S9 Ultra', 'Galaxy Tab S9+', 'Galaxy Tab S8', 'Galaxy Tab A9+'],
    xiaomi: ['Xiaomi Pad 6', 'Xiaomi Pad 6 Pro'],
    lenovo: ['Lenovo Tab P11 Pro', 'Lenovo Tab M10'],
    default: ['iPad Pro 11 M2', 'iPad Air 5 M1', 'Galaxy Tab S9', 'Xiaomi Pad 6'],
  },
  pc: {
    dell: ['Dell Vostro Desktop', 'Dell OptiPlex 7010', 'Màn hình Dell UltraSharp'],
    asus: ['PC Gaming Asus ROG', 'PC Workstation TUF'],
    hp: ['HP ProDesk 400', 'HP Pavilion Desktop'],
    lenovo: ['Lenovo ThinkCentre M70', 'PC IdeaCentre'],
    default: ['PC Gaming Core i5/i7', 'Workstation Đồ họa', 'Case Văn Phòng', 'iMac 24" M1/M3'],
  },
  watch: {
    apple: ['Apple Watch Ultra 2', 'Apple Watch Series 9', 'Apple Watch SE 2', 'Apple Watch Series 8'],
    samsung: ['Galaxy Watch 6 Classic', 'Galaxy Watch 6', 'Galaxy Watch 5 Pro'],
    xiaomi: ['Xiaomi Watch S3', 'Mi Band 8 Pro'],
    default: ['Apple Watch Series 9', 'Apple Watch Ultra 2', 'Galaxy Watch 6 Classic'],
  },
  audio: {
    apple: ['AirPods Pro 2', 'AirPods 3', 'AirPods Max'],
    sony: ['Sony WH-1000XM5', 'Sony WF-1000XM5', 'Sony LinkBuds S'],
    samsung: ['Galaxy Buds 2 Pro', 'Galaxy Buds FE'],
    default: ['AirPods Pro 2', 'Sony WH-1000XM5', 'Galaxy Buds 2 Pro'],
  },
};

const QUICK_DIAGNOSIS_BY_TYPE = {
  phone: [
    { label: '⚡ Hỏng IC sạc / Không sạc', diag: 'Hỏng cụm chân sạc hoặc chạm IC sạc nguồn, sạc không vào điện', method: 'Thay chân sạc zin mới, đo kiểm tra đường áp sạc VBUS' },
    { label: '📱 Sọc màn / Liệt cảm ứng', diag: 'Màn hình bị sọc chỉ, đốm mực, liệt cảm ứng một phần', method: 'Thay màn hình zin mới 100%, test cảm ứng đa điểm' },
    { label: '🔋 Chai pin / Phồng pin', diag: 'Pin chai phù nắp lưng, dung lượng thực dưới 75%, hay sập nguồn', method: 'Thay pin dung lượng chuẩn mới, kiểm tra dòng sạc xả ổn định' },
    { label: '🔌 Mất nguồn / Chập Vbatt', diag: 'Máy sập nguồn hoàn toàn, kẹp nguồn ăn dòng cao chạm Vbatt', method: 'Soi nhiệt dò tụ chạm trên bo mạch, xử lý chạm mạch nguồn' },
    { label: '📷 Camera rung / Mờ', diag: 'Cụm camera sau bị rung giật, không lấy nét, đốm ống kính', method: 'Thay thế cụm camera chính hãng, vệ sinh lăng kính' },
    { label: '💧 Rơi nước / Ẩm bo mạch', diag: 'Thiết bị vào nước rỉ sét chân linh kiện, chập phím bấm', method: 'Vệ sinh sấy khô sóng siêu âm toàn bộ mainboard, xử lý oxi hóa' },
    { label: '🔊 Loa trong / Loa ngoài rè', diag: 'Màng loa bị rách hoặc bám bụi dày, âm thanh rè nhỏ', method: 'Thay thế màng loa mới và vệ sinh lưới thoát âm' },
  ],
  laptop: [
    { label: '🌡️ Quá nhiệt / Quạt kêu to', diag: 'Bụi bẩn bít khe tản nhiệt, keo tản nhiệt khô làm máy nóng sập nguồn', method: 'Vệ sinh toàn bộ quạt & mainboard, tra keo Arctic MX-4 chính hãng' },
    { label: '🔋 Pin chai / Sập nguồn đột ngột', diag: 'Pin Laptop chai cell, dung lượng kém, rút sạc là sập nguồn', method: 'Thay pin Laptop zin chuẩn dung lượng, kiểm tra mạch sạc' },
    { label: '⌨️ Kẹt phím / Lỗi bàn phím', diag: 'Bàn phím liệt một số phím hoặc tự nhảy chữ do ẩm/đứt mạch', method: 'Thay cụm bàn phím Laptop mới, kiểm tra cáp touchpad' },
    { label: '🖥️ Sọc màn / Gãy bản lề', diag: 'Màn hình bị sọc/tối đèn nền hoặc bung chân ốc bản lề', method: 'Thay màn hình IPS chuẩn màu / gia cố bản lề chắc chắn' },
    { label: '💿 Lỗi Win/macOS / Chậm SSD', diag: 'Hệ điều hành lỗi file khởi động hoặc ổ cứng sức khỏe kém', method: 'Cài đặt Windows/macOS bản chuẩn, sao lưu & kiểm tra SSD' },
    { label: '🔌 Không lên nguồn / Lỗi Main', diag: 'Chạm nguồn đầu vào 19V hoặc lỗi IC nguồn trên mainboard', method: 'Đo dò áp bo mạch chủ laptop, thay thế tụ/IC chạm' },
  ],
  pc: [
    { label: '🌡️ Vệ sinh PC & Tra keo CPU/VGA', diag: 'Case PC đóng bụi dày, keo CPU khô gây quá nhiệt khi tải nặng', method: 'Vệ sinh tổng thể thùng máy, tra keo tản nhiệt gốm chuẩn' },
    { label: '⚡ Mất nguồn / Sập khi tải nặng', diag: 'Nguồn PSU sụt áp hoặc lỗi bo mạch chủ khiến PC không lên nguồn', method: 'Đo kiểm bộ nguồn PSU, test RAM/VGA và vệ sinh chân khe cắm' },
    { label: '💿 Cài Windows / Cứu dữ liệu', diag: 'Lỗi hệ điều hành hoặc ổ cứng HDD/SSD bad sector cần cứu dữ liệu', method: 'Cứu dữ liệu chuyên sâu trên máy đọc ổ cứng, cài lại Windows & Office' },
  ],
};

/**
 * Suy luận loại thiết bị chuẩn hóa ('phone' | 'laptop' | 'tablet' | 'pc' | 'watch' | 'audio' | null)
 */
export function resolveDeviceContext(source) {
  if (!source) {
    return {
      deviceType: null,
      deviceTypeLabel: 'Thiết bị',
      brandName: '',
      modelName: '',
      matchTokens: [],
    };
  }

  const dev = source.device || source.CustomerDevice || source;
  const catId = Number(source.category_id || dev?.category_id || dev?.category?.id || 0);
  const catName = normalizeCatalogText(
    source.category_name || dev?.category?.category_name || source.category?.category_name || ''
  );
  const rawBrand =
    source.brand_name || dev?.brand?.brand_name || dev?.brand || source.brand?.brand_name || '';
  const rawModel =
    source.model_name || dev?.model_name || dev?.device_name || source.device_model || '';

  const combined = normalizeCatalogText(`${catName} ${rawBrand} ${rawModel}`);

  let deviceType = null;
  if (catId === 1 || /\bdien thoai\b|smartphone/.test(catName)) deviceType = 'phone';
  else if (catId === 2 || /\blaptop\b|xach tay/.test(catName)) deviceType = 'laptop';
  else if (catId === 3 || /may tinh bang|tablet/.test(catName)) deviceType = 'tablet';
  else if (catId === 4 || /\bpc\b|de ban|workstation/.test(catName)) deviceType = 'pc';
  else if (catId === 5 || /dong ho|smartwatch/.test(catName)) deviceType = 'watch';
  else if (catId === 6 || /tai nghe|am thanh/.test(catName)) deviceType = 'audio';

  if (!deviceType) {
    if (WATCH_CUES.some((k) => hasCue(combined, k))) deviceType = 'watch';
    else if (TABLET_CUES.some((k) => hasCue(combined, k))) deviceType = 'tablet';
    else if (LAPTOP_CUES.some((k) => hasCue(combined, k))) deviceType = 'laptop';
    else if (AUDIO_CUES.some((k) => hasCue(combined, k))) deviceType = 'audio';
    else if (/\bpc\b|may ban|workstation/.test(combined)) deviceType = 'pc';
    else if (
      EXPLICIT_PHONE_CUES.some((k) => hasCue(combined, k)) ||
      PHONE_BRAND_ONLY_CUES.some((k) => hasCue(combined, k))
    ) {
      deviceType = 'phone';
    }
  }

  const tokens = Array.from(
    new Set(
      combined
        .split(/[\s/\-(),.]+/)
        .filter((t) => t.length >= 2 && !['chinh', 'hang', 'may', 'thiet'].includes(t))
    )
  );

  return {
    deviceType,
    deviceTypeLabel: DEVICE_TYPE_LABELS[deviceType] || 'Thiết bị',
    brandName: String(rawBrand || '').trim(),
    modelName: String(rawModel || '').trim(),
    combinedNorm: combined,
    matchTokens: tokens,
  };
}

/**
 * Suy ra category_id (1..6) từ một đối tượng Service khi điều hướng từ Bảng giá sang Đặt lịch.
 */
export function inferDeviceCategoryFromService(service) {
  const cls = classifyCatalogItem(service);
  if (cls.targetTypes.includes('laptop')) return 2;
  if (cls.targetTypes.includes('pc')) return 4;
  if (cls.targetTypes.includes('tablet')) return 3;
  if (cls.targetTypes.includes('watch')) return 5;
  if (cls.targetTypes.includes('audio')) return 6;
  if (cls.targetTypes.includes('phone')) return 1;
  return 1;
}

/**
 * Phân loại một mục Linh kiện (part_name) hoặc Dịch vụ (service_name) thuộc nhóm thiết bị nào.
 */
export function classifyCatalogItem(item) {
  const rawName = item?.part_name || item?.service_name || '';
  const norm = normalizeCatalogText(rawName);
  const targetTypes = new Set();

  if (WATCH_CUES.some((k) => hasCue(norm, k))) targetTypes.add('watch');
  if (TABLET_CUES.some((k) => hasCue(norm, k))) targetTypes.add('tablet');
  if (AUDIO_CUES.some((k) => hasCue(norm, k))) targetTypes.add('audio');
  if (LAPTOP_CUES.some((k) => hasCue(norm, k))) targetTypes.add('laptop');
  if (PC_CUES.some((k) => hasCue(norm, k))) targetTypes.add('pc');

  // Quạt tản nhiệt: phân biệt rõ giữa Laptop vs PC nếu không nêu đích danh
  if (norm.includes('quat tan nhiet')) {
    if (norm.includes('pc') || norm.includes('may ban') || norm.includes('case')) {
      targetTypes.add('pc');
    } else if (
      norm.includes('laptop') ||
      norm.includes('macbook') ||
      norm.includes('zephyrus') ||
      ['dell', 'asus', 'rog', 'tuf', 'hp', 'lenovo', 'acer', 'msi'].some((b) => hasCue(norm, b))
    ) {
      targetTypes.add('laptop');
    } else {
      targetTypes.add('laptop');
      targetTypes.add('pc');
    }
  }

  const hasNonPhoneCue = targetTypes.size > 0;
  if (
    EXPLICIT_PHONE_CUES.some((k) => hasCue(norm, k)) ||
    (!hasNonPhoneCue && PHONE_BRAND_ONLY_CUES.some((k) => hasCue(norm, k)))
  ) {
    targetTypes.add('phone');
  }

  // Ngoại lệ ghép liên thiết bị hợp lý
  if (norm.includes('keo tan nhiet') && !norm.includes('pc gaming') && !norm.includes('ve sinh laptop')) {
    targetTypes.add('laptop');
    targetTypes.add('pc');
  }
  if (norm.includes('windows 11') || norm.includes('cuu du lieu') || hasCue(norm, 'ssd') || hasCue(norm, 'hdd') || hasCue(norm, 'ram')) {
    targetTypes.add('laptop');
    targetTypes.add('pc');
  }
  if (norm.includes('cap sac nhanh type-c') || norm.includes('cap sac')) {
    if (!targetTypes.size) {
      targetTypes.add('phone');
      targetTypes.add('tablet');
    }
  }
  if (norm.includes('ep kinh')) {
    targetTypes.add('phone');
    if (!norm.includes('iphone') && !norm.includes('dien thoai')) {
      targetTypes.add('tablet');
    }
  }

  const isExplicitGenericIc =
    norm.includes('mat nguon') && !norm.includes('iphone') && !norm.includes('laptop') && !norm.includes('pc');
  const isExplicitUniversal = MULTI_DEVICE_CUES.some((k) => hasCue(norm, k)) || isExplicitGenericIc;
  const isUniversal = isExplicitUniversal;

  const matchedBrands = BRAND_TOKENS.filter((b) => hasCue(norm, b));

  return {
    targetTypes: Array.from(targetTypes),
    brands: matchedBrands,
    isUniversal,
    partCategory: classifyPartCategory(item),
  };
}

/**
 * Phân loại nhóm linh kiện/dịch vụ chuyên sâu (screen | battery | charger | camera_audio | cooling_case | ic_software | other).
 */
export function classifyPartCategory(item) {
  const norm = normalizeCatalogText(item?.part_name || item?.service_name || '');
  if (!norm) return 'other';

  if (
    ['chan sac', 'bo sac', 'cap sac', 'cu sac', 'de sac', 'cong sac'].some((k) =>
      norm.includes(k)
    )
  ) {
    return 'charger';
  }
  if (['man hinh', 'kinh cuong luc', 'ep kinh', 'mat kinh', 'cam ung'].some((k) => norm.includes(k))) {
    return 'screen';
  }
  if (/\bpin\b/.test(norm)) {
    return 'battery';
  }
  if (
    ['camera', 'loa', 'mic', 'faceid', 'truedepth', 'cam bien', 'tai nghe'].some((k) =>
      hasCue(norm, k)
    )
  ) {
    return 'camera_audio';
  }
  if (
    ['keo tan nhiet', 'quat tan nhiet', 'ban phim', 'ban le', 've sinh', 'hut am', 'khung suon', 'vo may', 'nap lung', 'trackpad', 'touchpad'].some(
      (k) => norm.includes(k)
    )
  ) {
    return 'cooling_case';
  }
  if (
    norm.includes('pmic') ||
    norm.includes('mainboard') ||
    norm.includes('bo mach') ||
    norm.includes('mat nguon') ||
    norm.includes('windows') ||
    norm.includes('macos') ||
    norm.includes('cuu du lieu') ||
    norm.includes('phan mem') ||
    hasCue(norm, 'ic') ||
    hasCue(norm, 'ssd') ||
    hasCue(norm, 'hdd') ||
    hasCue(norm, 'ram') ||
    hasCue(norm, 'psu')
  ) {
    return 'ic_software';
  }
  return 'other';
}

/**
 * Trả về danh sách bộ lọc nhóm linh kiện phù hợp theo loại thiết bị, kèm số lượng (nếu truyền items).
 */
export function getPartCategoryOptionsForDevice(deviceType = null, items = null) {
  const baseList =
    (deviceType && DEVICE_PART_CATEGORY_LABELS[deviceType]) || PART_CATEGORY_OPTIONS;
  if (!Array.isArray(items)) return baseList;

  return baseList.map((opt) => {
    const count =
      opt.id === 'all'
        ? items.length
        : items.filter((it) => classifyPartCategory(it) === opt.id).length;
    return { ...opt, count };
  });
}

/**
 * Chấm điểm mức độ tương thích của linh kiện/dịch vụ với thiết bị đang sửa (cao hơn = phù hợp hơn).
 */
export function getCatalogCompatibility(item, deviceCtx) {
  const normItem = normalizeCatalogText(item?.part_name || item?.service_name || '');
  const isTestItem = /\btest\b/i.test(item?.part_name || item?.service_name || '');

  if (!deviceCtx || !deviceCtx.deviceType) {
    return {
      isCompatibleType: true,
      isMatchingBrand: true,
      isExactMatch: false,
      score: isTestItem ? -5 : 1,
    };
  }

  const cls = classifyCatalogItem(item);
  const brandNorm = normalizeCatalogText(deviceCtx.brandName);
  const modelNorm = normalizeCatalogText(deviceCtx.modelName);

  const isCompatibleType =
    cls.isUniversal || cls.targetTypes.includes(deviceCtx.deviceType);

  const isAppleAliasMatch =
    brandNorm === 'apple' &&
    ((deviceCtx.deviceType === 'phone' && normItem.includes('iphone')) ||
      (deviceCtx.deviceType === 'laptop' && normItem.includes('macbook')) ||
      (deviceCtx.deviceType === 'tablet' && normItem.includes('ipad')) ||
      (deviceCtx.deviceType === 'watch' && normItem.includes('apple watch')) ||
      (deviceCtx.deviceType === 'audio' && normItem.includes('airpods')));

  let score = isCompatibleType ? 10 : 0;
  let isMatchingBrand = true;

  if (brandNorm && (hasCue(normItem, brandNorm) || isAppleAliasMatch)) {
    score += 20;
    isMatchingBrand = true;
  } else if (brandNorm && cls.brands.length > 0) {
    score -= 6;
    isMatchingBrand = false;
  }

  let tokenHits = 0;
  if (modelNorm) {
    for (const tk of deviceCtx.matchTokens) {
      if (tk.length >= 2 && normItem.includes(tk)) {
        tokenHits += 1;
      }
    }
    score += Math.min(tokenHits * 8, 30);
  }

  if (isTestItem) {
    score -= 20;
  }

  return {
    isCompatibleType,
    isMatchingBrand,
    isExactMatch: !isTestItem && score >= 25,
    score,
  };
}

/**
 * Lọc & sắp xếp danh sách Linh kiện / Dịch vụ ưu tiên đúng loại thiết bị, nhóm linh kiện, hãng & từ khóa.
 */
export function filterAndSortCatalog(
  items = [],
  deviceCtx,
  {
    onlyCompatibleType = true,
    onlyMatchingBrand = false,
    partCategory = 'all',
    searchKeyword = '',
    hideTestItems = false,
  } = {}
) {
  const kw = normalizeCatalogText(searchKeyword);

  const enriched = (items || [])
    .map((item) => {
      const compat = getCatalogCompatibility(item, deviceCtx);
      const cls = classifyCatalogItem(item);
      const rawName = item?.part_name || item?.service_name || '';
      const rawCode = item?.part_code || `P-${item?.id || ''}`;
      const catName = item?.category?.category_name || item?.category_name || '';
      const matchesSearch =
        !kw ||
        normalizeCatalogText(rawName).includes(kw) ||
        normalizeCatalogText(rawCode).includes(kw) ||
        normalizeCatalogText(catName).includes(kw);
      const isTest = /\btest\b/i.test(rawName);
      return {
        item,
        compat,
        cls,
        matchesSearch,
        isTest,
      };
    })
    .filter((entry) => !(hideTestItems && !kw.includes('test') && entry.isTest))
    .filter((entry) => entry.matchesSearch)
    .filter((entry) => !onlyCompatibleType || entry.compat.isCompatibleType)
    .filter((entry) => !onlyMatchingBrand || !deviceCtx?.brandName || entry.compat.isMatchingBrand)
    .filter((entry) => !partCategory || partCategory === 'all' || entry.cls.partCategory === partCategory);

  enriched.sort((a, b) => {
    if (b.compat.score !== a.compat.score) return b.compat.score - a.compat.score;
    const stockA = Number(a.item.stock_quantity ?? 1) > 0 ? 1 : 0;
    const stockB = Number(b.item.stock_quantity ?? 1) > 0 ? 1 : 0;
    if (stockB !== stockA) return stockB - stockA;
    return String(a.item.part_name || a.item.service_name || '').localeCompare(
      String(b.item.part_name || b.item.service_name || ''),
      'vi'
    );
  });

  return enriched.map((e) => ({
    ...e.item,
    _isExactMatch: e.compat.isExactMatch,
    _isCompatibleType: e.compat.isCompatibleType,
    _isMatchingBrand: e.compat.isMatchingBrand,
    _partCategory: e.cls.partCategory,
    _targetTypes: e.cls.targetTypes,
    _isUniversal: e.cls.isUniversal,
  }));
}

/**
 * Trả về danh sách chip triệu chứng lỗi gợi ý phù hợp theo loại thiết bị.
 */
export function getSuggestedIssuesByCategory(categoryIdOrCtx) {
  const typeKey = resolveDeviceTypeKey(categoryIdOrCtx);
  return SUGGESTED_ISSUES_BY_TYPE[typeKey] || SUGGESTED_ISSUES_BY_TYPE.phone;
}

/**
 * Gợi ý tên model máy phổ biến theo loại thiết bị và hãng.
 */
export function getModelSuggestions(categoryIdOrCtx, brandName = '') {
  const typeKey = resolveDeviceTypeKey(categoryIdOrCtx);
  const typeMap = MODEL_SUGGESTIONS_MAP[typeKey] || MODEL_SUGGESTIONS_MAP.phone;
  const bNorm = normalizeCatalogText(brandName);
  for (const key of Object.keys(typeMap)) {
    if (key !== 'default' && bNorm.includes(key)) {
      return typeMap[key];
    }
  }
  return typeMap.default;
}

/**
 * Trả về bộ chip chẩn đoán kỹ thuật 1-click phù hợp theo loại thiết bị.
 */
export function getQuickDiagnosisForDevice(categoryIdOrCtx) {
  const typeKey = resolveDeviceTypeKey(categoryIdOrCtx);
  if (typeKey === 'laptop') return QUICK_DIAGNOSIS_BY_TYPE.laptop;
  if (typeKey === 'pc') return QUICK_DIAGNOSIS_BY_TYPE.pc;
  return QUICK_DIAGNOSIS_BY_TYPE.phone;
}

function resolveDeviceTypeKey(categoryIdOrCtx) {
  if (typeof categoryIdOrCtx === 'object' && categoryIdOrCtx?.deviceType) {
    return categoryIdOrCtx.deviceType;
  }
  const id = Number(categoryIdOrCtx || 1);
  if (id === 2) return 'laptop';
  if (id === 3) return 'tablet';
  if (id === 4) return 'pc';
  if (id === 5) return 'watch';
  if (id === 6) return 'audio';
  return 'phone';
}

/**
 * Sắp xếp danh sách hãng sản xuất (brands) theo loại thiết bị đang chọn, đẩy hãng phù hợp lên đầu.
 */
export function sortBrandsForCategory(brands = [], categoryIdOrCtx) {
  const ctx =
    typeof categoryIdOrCtx === 'object'
      ? categoryIdOrCtx
      : resolveDeviceContext({ category_id: categoryIdOrCtx });
  const preferred = CATEGORY_BRAND_PREFERENCE[ctx.deviceType] || CATEGORY_BRAND_PREFERENCE.phone;

  const validBrands = (brands || []).filter((b) => !/\btest\b/i.test(b.brand_name || ''));
  const compatible = validBrands.filter((b) => preferred.includes(normalizeCatalogText(b.brand_name)));
  const pool = compatible.length > 0 ? compatible : validBrands;

  return [...pool].sort((a, b) => {
    const aNorm = normalizeCatalogText(a.brand_name);
    const bNorm = normalizeCatalogText(b.brand_name);
    const idxA = preferred.indexOf(aNorm);
    const idxB = preferred.indexOf(bNorm);
    if (idxA !== -1 && idxB !== -1) return idxA - idxB;
    if (idxA !== -1) return -1;
    if (idxB !== -1) return 1;
    return String(a.brand_name || '').localeCompare(String(b.brand_name || ''), 'vi');
  });
}
