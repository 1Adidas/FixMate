import React, { useState } from 'react';
import {
  BookOpen,
  Search,
  Cpu,
  AlertTriangle,
  CheckCircle2,
  Bookmark,
  Plus,
  Trash2,
  Smartphone,
  Laptop,
  HelpCircle,
  Lightbulb,
  FileCode,
  Tag,
  ExternalLink
} from 'lucide-react';
import toast from 'react-hot-toast';

// Dữ liệu cẩm nang pan bệnh chuẩn kỹ thuật
const INITIAL_KNOWLEDGE_BASE = [
  {
    id: 1,
    deviceType: 'iPhone / iPad',
    title: 'Lỗi Panic Full / Reset Counter',
    category: 'Nguồn & Khởi Động',
    symptoms: 'Máy dùng được 3-5 phút tự khởi động lại, log analytics báo bug type 210, panicString...',
    cause: 'Đứt đường I2C/SPI cảm biến nhiệt độ (pin, mic sạc, cụm loa trong) hoặc hư hỏng cáp sạc.',
    steps: [
      '1. Vào Cài đặt > Quyền riêng tư > Phân tích & Cải tiến > Dữ liệu phân tích.',
      '2. Tìm file có tiền tố "Panic-full" mới nhất.',
      '3. Tìm dòng "Missing sensor: Prs0" (Lỗi áp kế chân sạc) hoặc "Mic1" (Cáp sạc) hoặc "TG0B" (Cảm biến pin).',
      '4. Thay thế cụm cáp sạc hoặc cáp loa trong chính hãng để xác định nguyên nhân.',
      '5. Nếu vẫn bị, kiểm tra trở kháng cuộn dây FL hoặc tụ lọc trên đường I2C_AP_SCL/SDA.'
    ],
    riskLevel: 'Trung bình',
    tags: ['Panic Full', 'Reset Counter', 'I2C', 'Tự khởi động']
  },
  {
    id: 2,
    deviceType: 'iPhone',
    title: 'Lỗi iTunes / 3uTools: Error 4013, 4014',
    category: 'Firmware & Ổ Cứng',
    symptoms: 'Chạy lại phần mềm tới 19% hoặc 20% thanh trạng thái thì báo lỗi 4013 hoặc 4014, màn hình chớp tắt.',
    cause: 'Thường do chập cụm cảm biến FaceID (loa trong cáp trên) hoặc hở chân ổ cứng NAND / CPU.',
    steps: [
      '1. Cách ly hoàn toàn cáp loa trong / FaceID ra khỏi mainboard rồi kiểm tra lại.',
      '2. Thay thế cáp sạc kết nối máy tính bằng cáp zin MFi.',
      '3. Kiểm tra áp cấp cho NAND (VCC 3.0V và VDD 1.8V).',
      '4. Nếu áp đủ, tiến hành đục ổ cứng NAND đưa vào đế nạp kiểm tra (Repair Bad Blocks) hoặc đóng lại chân.',
      '5. Bước cuối: Đóng lại CPU nếu rơi rớt cong mainboard.'
    ],
    riskLevel: 'Cao',
    tags: ['4013', '4014', 'NAND', 'FaceID', 'Treo DFU']
  },
  {
    id: 3,
    deviceType: 'Android (Samsung / Xiaomi)',
    title: 'Mất Sạc Nhanh / Báo Ẩm Chân Sạc Giả Lập',
    category: 'Mạch Sạc & Nguồn',
    symptoms: 'Cắm sạc báo "Phát hiện độ ẩm tại cổng sạc" dù máy khô ráo hoàn toàn, chỉ sạc chậm hoặc không nhận sạc.',
    cause: 'Oxy hóa chân sạc Type-C, rò rỉ tụ lọc đường CC1/CC2 hoặc lỗi IC quản lý sạc Sub-board.',
    steps: [
      '1. Vệ sinh kỹ cụm sạc bằng cồn Isopropyl 99% và bàn chải chuyên dụng dưới kính hiển vi.',
      '2. Đo trở kháng 2 chân CC1 và CC2 trên cổng sạc Type-C (chuẩn khoảng 400 - 600 ohm).',
      '3. Nếu một chân rò mass (<100 ohm), gỡ bỏ Diode bảo vệ ESD trên bo phụ.',
      '4. Thay thế cụm bo sạc dưới (Sub-board) nếu hỏng socket kết nối bo mẹ.',
      '5. Kiểm tra cáp nối bo mẹ - bo sạc (Main-Sub Flex).'
    ],
    riskLevel: 'Thấp',
    tags: ['Báo ẩm', 'Sạc Type-C', 'Bo sạc', 'Samsung S20/S21/S22']
  },
  {
    id: 4,
    deviceType: 'Laptop / MacBook',
    title: 'Không Kích Nguồn / Ăn Dòng Chờ 0.01A - 0.03A',
    category: 'Nguồn & Mainboard',
    symptoms: 'Cắm sạc máy cấp dòng ăn dòng tĩnh 0.01A - 0.02A, bấm nút nguồn không có phản ứng, quạt không quay.',
    cause: 'Chưa có áp 3V3 / 5V cấp trước, mất lệnh EN kích nguồn từ chip I/O hoặc chập tụ đường tải sau.',
    steps: [
      '1. Đo áp đầu vào DC-IN tại trở gánh PR301 xem có đủ 19V / 20V không.',
      '2. Đo cuộn dây nguồn xung 3.3V và 5V (PL302/PL303) xem đã có áp mở trước hay chưa.',
      '3. Đo trở kháng các cuộn dây về mass để phát hiện chập nhánh.',
      '4. Kiểm tra điều kiện chip I/O (EC/SIO): Chân VCC 3.3V, lệnh ACIN, chân kích PWR_SW# hạ từ 3.3V xuống 0V khi nhấn nút.',
      '5. Nạp lại BIOS chuẩn từ kho rom nhà máy.'
    ],
    riskLevel: 'Cao',
    tags: ['Ăn dòng', 'Mất nguồn', '3V3 5V', 'Laptop Dell/HP', 'I/O Chip']
  },
  {
    id: 5,
    deviceType: 'Smartphone & Tablet',
    title: 'Máy Rơi Nước / Vô Nước Chậm Chờn',
    category: 'Cứu Hộ Thiết Bị',
    symptoms: 'Rơi nước, mất nguồn hoặc nóng ran một vùng trên mainboard sau khi cắm pin.',
    cause: 'Muối khoáng tạo đường dẫn điện gây chập mạch đường VBAT / VDD_MAIN.',
    steps: [
      '1. TUYỆT ĐỐI KHÔNG CẮM SẠC HOẶC BẬT NGUỒN khi vừa nhận máy.',
      '2. Ngắt kết nối pin ngay lập tức.',
      '3. Mở seal chắn lồng sắt, rửa sạch mainboard trong máy rung siêu âm bằng cồn 99%.',
      '4. Sấy khô main ở nhiệt độ 80-90 độ C trong 20 phút.',
      '5. Soi kính hiển vi tìm các chân IC bị mốc xanh/đen, cạo sạch và hàn lại chì.',
      '6. Kẹp nguồn máy đo dòng dò (nếu ăn dòng trước thì dùng xịt lạnh hoặc camera nhiệt để tìm linh kiện chập).'
    ],
    riskLevel: 'Khẩn cấp',
    tags: ['Vào nước', 'Máy rung siêu âm', 'Chập VBAT', 'Camera nhiệt']
  }
];

export const RepairKnowledgePage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('ALL');
  const [activeItem, setActiveItem] = useState(INITIAL_KNOWLEDGE_BASE[0]);
  const [notes, setNotes] = useState(() => {
    try {
      const saved = localStorage.getItem('tech_personal_notes');
      return saved ? JSON.parse(saved) : [
        { id: 1, text: 'Mẹo iPhone 11: Khi thay màn hình cần sàn IC màn hoặc chép TrueTone từ màn cũ sang mới nhận đủ tính năng.', date: '15/09/2026' },
        { id: 2, text: 'Mẹo Laptop Asus TUF: Lỗi hay sập khi chơi game thường do keo tản nhiệt CPU bị khô hoặc bụi nghẹt quạt tản gió.', date: '10/09/2026' }
      ];
    } catch {
      return [];
    }
  });
  const [newNote, setNewNote] = useState('');

  const deviceTypes = ['ALL', 'iPhone / iPad', 'iPhone', 'Android (Samsung / Xiaomi)', 'Laptop / MacBook', 'Smartphone & Tablet'];

  const filteredItems = INITIAL_KNOWLEDGE_BASE.filter((item) => {
    const matchType = selectedType === 'ALL' || item.deviceType.toLowerCase().includes(selectedType.toLowerCase());
    const matchSearch =
      !searchTerm ||
      item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.symptoms.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.tags.some((t) => t.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchType && matchSearch;
  });

  const handleAddNote = (e) => {
    e.preventDefault();
    if (!newNote.trim()) return;
    const item = {
      id: Date.now(),
      text: newNote.trim(),
      date: new Date().toLocaleDateString('vi-VN')
    };
    const updated = [item, ...notes];
    setNotes(updated);
    localStorage.setItem('tech_personal_notes', JSON.stringify(updated));
    setNewNote('');
    toast.success('Đã lưu mẹo kỹ thuật vào sổ tay');
  };

  const handleDeleteNote = (id) => {
    const updated = notes.filter((n) => n.id !== id);
    setNotes(updated);
    localStorage.setItem('tech_personal_notes', JSON.stringify(updated));
    toast.success('Đã xóa ghi chú');
  };

  return (
    <div className="space-y-4">
      {/* POS Header */}
      <div className="pos-header">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-bold text-slate-900">Cẩm nang kỹ thuật & Sơ đồ pan bệnh</h1>
            <p className="text-xs text-slate-500">Tra cứu mã lỗi phần cứng, quy trình chẩn đoán mạch nguồn và sổ tay mẹo vặt</p>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Tìm kiếm theo mã lỗi (Panic full, 4013), triệu chứng (ăn dòng, mất nguồn, sạc không vào)..."
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
            {deviceTypes.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setSelectedType(type)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  selectedType === type
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                }`}
              >
                {type === 'ALL' ? 'Tất cả dòng máy' : type}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Layout 2 cột: Danh sách cẩm nang & Chi tiết giải pháp */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Cột trái: Danh sách Pan bệnh (5 cols) */}
        <div className="lg:col-span-5 space-y-2.5">
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider px-1">
            Danh Mục Pan Bệnh ({filteredItems.length})
          </div>

          {filteredItems.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-lg p-8 text-center text-xs text-slate-400">
              Không tìm thấy pan bệnh phù hợp với từ khóa.
            </div>
          ) : (
            filteredItems.map((item) => {
              const isSelected = activeItem?.id === item.id;
              return (
                <div
                  key={item.id}
                  onClick={() => setActiveItem(item)}
                  className={`p-3.5 rounded-lg border cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-indigo-50/70 border-indigo-500 shadow-xs'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold">
                      {item.deviceType}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      item.riskLevel === 'Khẩn cấp'
                        ? 'bg-rose-50 text-rose-700 border border-rose-200'
                        : item.riskLevel === 'Cao'
                        ? 'bg-amber-50 text-amber-700 border border-amber-200'
                        : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    }`}>
                      Mức độ: {item.riskLevel}
                    </span>
                  </div>

                  <h3 className="mt-2 text-xs font-bold text-slate-900 leading-snug">
                    {item.title}
                  </h3>

                  <p className="mt-1 text-[11px] text-slate-500 line-clamp-2">
                    {item.symptoms}
                  </p>

                  <div className="mt-2 flex flex-wrap gap-1">
                    {item.tags.map((tag, tIdx) => (
                      <span
                        key={tIdx}
                        className="text-[9px] px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded font-mono"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Cột phải: Chi tiết quy trình xử lý & Sổ tay mẹo (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          {activeItem && (
            <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-xs space-y-4">
              <div className="border-b border-slate-200 pb-3">
                <div className="flex items-center gap-2 text-xs text-indigo-600 font-bold uppercase tracking-wider">
                  <Cpu className="h-4 w-4" />
                  {activeItem.category} • {activeItem.deviceType}
                </div>
                <h2 className="text-base font-bold text-slate-900 mt-1">
                  {activeItem.title}
                </h2>
              </div>

              {/* Triệu chứng & Nguyên nhân */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="p-3 bg-amber-50/60 border border-amber-200/70 rounded-lg text-xs space-y-1">
                  <span className="font-bold text-amber-900 flex items-center gap-1">
                    <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
                    Triệu chứng nhận biết:
                  </span>
                  <p className="text-amber-800 leading-relaxed font-medium">
                    {activeItem.symptoms}
                  </p>
                </div>

                <div className="p-3 bg-blue-50/60 border border-blue-200/70 rounded-lg text-xs space-y-1">
                  <span className="font-bold text-blue-900 flex items-center gap-1">
                    <Lightbulb className="h-3.5 w-3.5 text-blue-600" />
                    Nguyên nhân chính:
                  </span>
                  <p className="text-blue-800 leading-relaxed font-medium">
                    {activeItem.cause}
                  </p>
                </div>
              </div>

              {/* Các bước xử lý chuẩn */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Quy trình đo đạc & khắc phục pan bệnh:
                </h4>
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-2">
                  {activeItem.steps.map((step, sIdx) => (
                    <div key={sIdx} className="text-xs text-slate-700 font-medium leading-relaxed">
                      {step}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Sổ tay Mẹo & Ghi Chú Kỹ Thuật Cá Nhân */}
          <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Bookmark className="h-4 w-4 text-amber-500" />
                Sổ Tay Mẹo Thực Chiến Của Kỹ Thuật Viên
              </h3>
              <span className="text-[11px] text-slate-500 font-medium">
                Lưu vào máy tính làm việc
              </span>
            </div>

            {/* Form thêm mẹo mới */}
            <form onSubmit={handleAddNote} className="flex gap-2">
              <input
                type="text"
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder="Ghi lại mẹo pan bệnh vừa giải quyết được hôm nay..."
                className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all font-medium"
              />
              <button
                type="submit"
                className="px-3.5 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors shrink-0"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Thêm mẹo</span>
              </button>
            </form>

            {/* Danh sách các mẹo cá nhân */}
            <div className="space-y-2">
              {notes.map((note) => (
                <div
                  key={note.id}
                  className="p-3 bg-slate-50 hover:bg-slate-100/80 border border-slate-200/70 rounded-lg flex items-start justify-between gap-3 text-xs transition-colors"
                >
                  <div className="space-y-0.5">
                    <p className="text-slate-800 font-medium leading-relaxed">{note.text}</p>
                    <span className="text-[10px] text-slate-400 font-mono">Ghi ngày: {note.date}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteNote(note.id)}
                    className="text-slate-400 hover:text-rose-600 p-1 transition-colors"
                    title="Xóa mẹo"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RepairKnowledgePage;
