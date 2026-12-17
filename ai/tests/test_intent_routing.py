"""Regression corpus for customer intent routing; no database or model calls."""
import unittest

from app.agent import detect_intent, is_natural_booking_request


CHAT_CASES = [
    # Diagnosis and technical explanations must not start a repair intake.
    "Laptop Dell kêu tít vài tiếng rồi mới vào Windows, đó là lỗi gì?",
    "Có cần mang laptop đi kiểm tra không?",
    "co can mang may di kiem tra khong",
    "Pin điện thoại tụt nhanh sau khi cập nhật hệ điều hành là do đâu?",
    "SSD SATA và NVMe khác nhau ra sao khi dùng laptop?",
    "Laptop nóng và quạt kêu to có thể do nguyên nhân nào?",
    "Điện thoại rơi nước, em nên làm gì ngay?",
    "Màn hình chỉ nứt kính ngoài, cảm ứng vẫn dùng được thì sao?",
    "Máy bật lên có tiếng bíp liên tục nhưng vẫn vào Windows, có đáng lo không?",
    "iPhone tự tắt nguồn khi pin còn 30% là bị gì?",
    # Service and price questions go to the catalog-aware chat path.
    "Laptop nóng, quạt kêu thì có vệ sinh được không?",
    "FixMate có nhận vệ sinh laptop và tra keo tản nhiệt không?",
    "Thay pin MacBook giá bao nhiêu?",
    "Điện thoại vỡ kính nhưng màn vẫn hiển thị thì ép kính hay thay màn?",
    "Có thay được bàn phím laptop Dell không?",
    "Cài Windows và cứu dữ liệu SSD có trong danh mục không?",
    "Thay cường lực điện thoại bao nhiêu tiền?",
    "Có sửa bản lề laptop không?",
    # Booking capability questions are consultations, not consent to create a record.
    "Mai mình mang laptop qua sửa được không?",
    "Có cần đặt lịch trước không?",
    "Mình có cần mang máy tới cửa hàng không?",
    "Can mang dien thoai di kiem tra ko?",
    # Store and policy questions stay in chat.
    "FixMate mở cửa đến mấy giờ?",
    "Chi nhánh ở đâu vậy?",
    "Chính sách bảo hành pin thế nào?",
    "Bên mình có khuyến mãi gì không?",
    # Mixed needs should be answered, not treated as a booking command.
    "Mình muốn thay pin, cài Windows và sửa bản lề; cả ba có trong bảng giá không?",
    "cam sau ip bi mo, pin chai voi muon ve sinh may vao nuoc, shop co lam ko",
]

BOOKING_CASES = [
    "Mình muốn đặt lịch vệ sinh laptop.",
    "Đặt lịch vệ sinh PC chiều mai 15h giúp mình.",
    "Cho mình đặt lịch sửa iPhone 14 Pro.",
    "Mình muốn mang MacBook qua thay pin, hướng dẫn mình đặt lịch nhé.",
    "Đăng ký sửa laptop Dell giúp mình.",
]

TRACKING_CASES = [
    "Tra cứu đơn sửa chữa.",
    "Máy mình sửa tới đâu rồi?",
    "Kiểm tra giúp mình đơn RP-20261217-1234.",
    "Xem tiến độ sửa máy bằng số điện thoại 0901234567.",
]


class IntentRoutingTests(unittest.TestCase):
    def test_customer_questions_are_not_bookings(self):
        for message in CHAT_CASES:
            with self.subTest(message=message):
                self.assertEqual(detect_intent(message, {}), "general_chat")
                self.assertFalse(is_natural_booking_request(message))

    def test_clear_booking_requests_start_booking(self):
        for message in BOOKING_CASES:
            with self.subTest(message=message):
                self.assertEqual(detect_intent(message, {}), "booking_start")

    def test_order_tracking_is_separate_from_booking(self):
        for message in TRACKING_CASES:
            with self.subTest(message=message):
                self.assertIn(
                    detect_intent(message, {}),
                    {"order_lookup_prompt", "order_lookup_by_code", "order_lookup_by_phone"},
                )

    def test_business_question_during_booking_preserves_flow(self):
        state = {"flow": "booking", "step": "get_name", "data": {"device_model": "Laptop Dell"}}
        self.assertEqual(detect_intent("Thay pin MacBook giá bao nhiêu?", state), "general_chat")
        self.assertEqual(detect_intent("Nguyễn Văn An", state), "booking_flow")


if __name__ == "__main__":
    unittest.main()
