import { Link } from 'react-router-dom'
import Icon from '../../components/Icon/Icon'

const policySections = [
  {
    icon: 'database',
    title: '1. Dữ liệu chúng tôi thu thập',
    items: [
      'Thông tin tài khoản: họ tên, địa chỉ email, số điện thoại và địa chỉ giao hàng khi bạn đăng ký hoặc đặt mua cây.',
      'Thông tin xác minh hồ sơ (tùy chọn): dữ liệu trích xuất từ tính năng quét CCCD (OCR) chỉ được xử lý để điền nhanh biểu mẫu cá nhân.',
      'Thông tin giao dịch: mã đơn hàng, phương thức thanh toán qua PayOS hoặc tiền mặt (chúng tôi không lưu thông tin thẻ ngân hàng của bạn).',
    ],
  },
  {
    icon: 'lock',
    title: '2. Mã hóa & Bảo vệ dữ liệu',
    items: [
      'Toàn bộ dữ liệu truyền tải giữa trình duyệt và máy chủ được mã hóa bằng giao thức HTTPS (SSL/TLS).',
      'Mật khẩu người dùng được băm một chiều bằng thuật toán bcrypt trước khi lưu trữ trong cơ sở dữ liệu.',
      'Hệ thống API được bảo vệ bằng Security Headers (Helmet), kiểm soát nguồn truy cập (CORS) và giới hạn tần suất yêu cầu (Rate Limiting) chống tấn công tự động.',
    ],
  },
  {
    icon: 'admin_panel_settings',
    title: '3. Phân quyền & Giám sát truy cập',
    items: [
      'Áp dụng nguyên tắc phân quyền tối thiểu (Least Privilege) giữa khách hàng và quản trị viên.',
      'Các truy cập bất thường và sự cố bảo mật được ghi nhận vào nhật ký hệ thống để kịp thời phát hiện và ngăn chặn.',
      'Cơ sở dữ liệu được sao lưu định kỳ nhằm đảm bảo khả năng phục hồi dữ liệu an toàn khi có sự cố kỹ thuật.',
    ],
  },
  {
    icon: 'verified_user',
    title: '4. Quyền của khách hàng',
    items: [
      'Bạn có quyền xem, chỉnh sửa thông tin cá nhân bất kỳ lúc nào tại trang Hồ sơ cá nhân.',
      'Bạn có thể liên hệ với Aether Plant Shop để yêu cầu hỗ trợ khóa hoặc xóa tài khoản và dữ liệu liên quan.',
      'Nếu phát hiện dấu hiệu truy cập trái phép hoặc lỗ hổng bảo mật, vui lòng báo ngay cho chúng tôi qua trang Liên hệ.',
    ],
  },
]

function PrivacyPolicy() {
  return (
    <main className="flex-1 bg-surface text-on-surface py-12 px-gutter-md lg:px-page-margin">
      <div className="max-w-4xl mx-auto flex flex-col gap-8">
        <div className="flex flex-col gap-3 border-b border-outline-variant pb-6">
          <span className="inline-flex items-center gap-2 text-label-md font-label text-primary uppercase tracking-wider">
            <Icon name="shield" className="text-[18px]" />
            An toàn &amp; Quyền riêng tư
          </span>
          <h1 className="font-headline text-display-sm md:text-display-md text-on-surface">
            Chính sách Bảo mật Thông tin
          </h1>
          <p className="font-body text-body-lg text-on-surface-variant">
            Aether Plant Shop cam kết bảo vệ thông tin cá nhân và quyền riêng tư của khách hàng trong suốt quá trình trải nghiệm và mua sắm.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6">
          {policySections.map((section) => (
            <section
              key={section.title}
              className="rounded-2xl bg-surface-container-low border border-outline-variant p-6 flex flex-col gap-3"
            >
              <h2 className="font-headline text-title-lg text-primary flex items-center gap-2.5">
                <Icon name={section.icon} className="text-[22px]" />
                {section.title}
              </h2>
              <ul className="list-disc pl-5 flex flex-col gap-2 font-body text-body-md text-on-surface-variant">
                {section.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <div className="rounded-2xl bg-primary-container/30 border border-primary/20 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-headline text-title-md text-on-surface">
              Cần hỗ trợ hoặc báo cáo sự cố bảo mật?
            </h3>
            <p className="font-body text-body-md text-on-surface-variant">
              Đội ngũ kỹ thuật Aether Plant Shop tiếp nhận và phản hồi trong vòng 24 giờ.
            </p>
          </div>
          <Link
            to="/contact"
            className="px-5 py-2.5 rounded-full bg-primary text-on-primary font-label text-label-lg hover:opacity-90 transition-opacity whitespace-nowrap"
          >
            Liên hệ hỗ trợ
          </Link>
        </div>
      </div>
    </main>
  )
}

export default PrivacyPolicy
