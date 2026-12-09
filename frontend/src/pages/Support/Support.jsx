import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '../../components/Icon/Icon'

const TOPICS = [
  { label: 'Tất cả', display: 'Tất cả chủ đề', icon: 'chevron_right' },
  { label: 'Cây Trong Nhà', display: 'Cây Trong Nhà', icon: 'potted_plant' },
  { label: 'Cây Ngoài Trời', display: 'Cây Ngoài Trời', icon: 'park' },
  { label: 'Sen Đá & Xương Rồng', display: 'Sen Đá & Xương Rồng', icon: 'psychiatry' },
  { label: 'Chậu & Bình Hoa', display: 'Chậu & Bình Hoa', icon: 'inventory_2' },
]

const FAQS = [
  {
    id: 1,
    category: 'Cây Trong Nhà',
    question: 'Cây Monstera Deliciosa hoặc Trầu Bà bị vàng lá phải làm sao?',
    answer:
      'Nguyên nhân phổ biến nhất là tưới quá nhiều khiến rễ bị úng hoặc đặt cây sát luồng gió máy lạnh. Hãy kiểm tra độ ẩm đất ở độ sâu 3–5cm trước khi tưới, cắt bỏ lá vàng sát gốc bằng kéo sạch và di chuyển chậu đến nơi có ánh sáng tán xạ dịu.',
    defaultOpen: true,
  },
  {
    id: 2,
    category: 'Cây Trong Nhà',
    question: 'Phòng ngủ ít nắng hoặc bật điều hòa thường xuyên nên trồng cây gì?',
    answer:
      'Bạn có thể chọn Lưỡi Hổ Thái (nhả oxy vào ban đêm), Kim Tiền Lộc hoặc Lan Ý Mỹ. Các dòng cây này chịu bóng tốt, chỉ cần 1–2 lần tưới/tuần và thỉnh thoảng lau sạch bụi trên mặt lá để cây quang hợp hiệu quả.',
  },
  {
    id: 3,
    category: 'Sen Đá & Xương Rồng',
    question: 'Bao lâu nên tưới nước cho Sen Đá Nâu và Xương Rồng Kim Hổ?',
    answer:
      'Với Sen Đá Nâu, chỉ tưới 1 lần/tuần quanh gốc (tránh đọng nước lên tán lá) khi giá thể đã khô hoàn toàn. Xương Rồng Kim Hổ cần ít nước hơn, trung bình 10–14 ngày/lần và cần tối thiểu 3–4 giờ nắng nhẹ buổi sáng mỗi ngày.',
  },
  {
    id: 4,
    category: 'Chậu & Bình Hoa',
    question: 'Chậu gốm, chậu đá mài có lỗ thoát nước sẵn không?',
    answer:
      'Tất cả chậu gốm, chậu sứ, chậu đá mài và chậu đất nung tại Aether Plant Shop đều được khoan lỗ thoát nước tiêu chuẩn ở đáy và tặng kèm đĩa hứng nước đồng bộ, giúp sàn gỗ hoặc bàn làm việc luôn khô ráo.',
  },
  {
    id: 5,
    category: 'Cây Ngoài Trời',
    question: 'Chính sách giao hàng và bảo hành đổi trả cây 7 ngày như thế nào?',
    answer:
      'Các đơn hàng đều được bọc chống sốc 3 lớp và cố định bầu đất. Nếu cây bị gãy cành, vỡ chậu hoặc sốc nhiệt khi vận chuyển, Aether bảo hành 1 đổi 1 hoàn toàn miễn phí trong vòng 7 ngày kể từ khi nhận hàng.',
  },
  {
    id: 6,
    category: 'Cây Ngoài Trời',
    question: 'Cây ban công hoặc sân vườn mới mua về có cần thay chậu ngay không?',
    answer:
      'Không cần thiết. Cây tại Aether đã được sang chậu với giá thể tơi xốp giàu dinh dưỡng và thuần khí hậu trước khi xuất vườn. Bạn chỉ nên sang chậu sau 6–12 tháng khi thấy rễ mọc đầy đáy chậu.',
  },
]

function Support() {
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')
  const [activeTopic, setActiveTopic] = useState('Tất cả')

  const filteredFaqs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return FAQS.filter((item) => {
      const matchTopic = activeTopic === 'Tất cả' || item.category === activeTopic
      const matchQuery =
        !q ||
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      return matchTopic && matchQuery
    })
  }, [searchQuery, activeTopic])

  const scrollToFaq = (topic) => {
    if (topic) setActiveTopic(topic)
    const el = document.getElementById('heading-faq')
    if (el) {
      setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 60)
    }
  }

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    scrollToFaq()
  }

  return (
    <main className="flex-1">
      {/* 1. Hero Search Banner */}
      <section
        aria-labelledby="heading-support-hero"
        className="max-w-7xl mx-auto px-gutter-md lg:px-page-margin py-gutter-lg lg:py-gutter-xl"
      >
        <div className="relative overflow-hidden bg-surface-container-low border border-outline-variant rounded-xl px-6 py-12 sm:px-12 sm:py-16 flex flex-col items-center text-center gap-6">
          <svg
            aria-hidden="true"
            viewBox="0 0 240 240"
            fill="none"
            className="pointer-events-none absolute -left-8 -bottom-10 w-64 h-64 text-primary opacity-10"
          >
            <path
              d="M40 220C40 140 90 70 190 30C170 110 120 180 40 220Z"
              stroke="currentColor"
              strokeWidth="2"
            />
            <path d="M40 220C95 155 135 100 190 30" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          <svg
            aria-hidden="true"
            viewBox="0 0 240 240"
            fill="none"
            className="pointer-events-none absolute -right-8 -top-10 w-64 h-64 text-secondary opacity-10"
          >
            <path
              d="M200 20C200 100 150 170 50 210C70 130 120 60 200 20Z"
              stroke="currentColor"
              strokeWidth="2"
            />
            <path d="M200 20C145 85 105 140 50 210" stroke="currentColor" strokeWidth="1.5" />
          </svg>

          <span className="relative inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-md">
            <Icon name="support_agent" className="text-[16px]" />
            <span>Aether Care Studio · Phản hồi trong 15 phút</span>
          </span>

          <h1
            id="heading-support-hero"
            className="relative font-display text-display-lg-mobile lg:text-display-lg text-primary max-w-3xl text-balance"
          >
            Trung Tâm Hỗ Trợ &amp; Chăm Sóc Khách Hàng
          </h1>

          <p className="relative font-body text-body-lg text-on-surface-variant max-w-2xl text-pretty">
            Giải đáp nhanh chóng về đơn hàng, chính sách bảo hành cây xanh và hướng dẫn chăm sóc từng dòng cây nội thất.
          </p>

          <form onSubmit={handleSearchSubmit} role="search" className="relative w-full max-w-2xl mt-2">
            <div className="flex items-center bg-surface-container-lowest border border-outline-variant rounded-full px-5 py-2.5 shadow-sm focus-within:border-primary transition-colors">
              <Icon name="search" className="text-on-surface-variant text-[22px] mr-3 shrink-0" />
              <input
                type="search"
                aria-label="Tìm kiếm câu hỏi hỗ trợ"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Nhập câu hỏi, chủ đề hoặc tên cây cần tư vấn chăm sóc..."
                className="w-full bg-transparent border-0 p-0 text-body-md text-on-surface placeholder:text-on-surface-variant focus:ring-0"
              />
              <button
                type="submit"
                className="ml-3 px-5 py-2 rounded-full bg-primary text-on-primary hover:bg-secondary transition-colors shrink-0 font-label text-label-lg"
              >
                Tìm kiếm
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* 2. 4 Quick Support Action Cards */}
      <section
        aria-labelledby="heading-quick-actions"
        className="max-w-7xl mx-auto px-gutter-md lg:px-page-margin py-gutter-lg"
      >
        <h2 id="heading-quick-actions" className="sr-only">
          Các dịch vụ hỗ trợ nhanh
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
          <button
            type="button"
            onClick={() => navigate('/my-orders')}
            className="text-left bg-surface-container-lowest border border-outline-variant rounded-lg p-6 flex flex-col gap-3 h-full hover:border-primary transition-colors"
          >
            <div className="w-11 h-11 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
              <Icon name="local_shipping" className="text-[22px]" />
            </div>
            <h3 className="font-title text-label-lg text-on-surface">Tra Cứu Đơn Hàng</h3>
            <p className="font-body text-body-md text-on-surface-variant">
              Kiểm tra trạng thái giao cây &amp; chi tiết đơn hàng.
            </p>
          </button>

          <button
            type="button"
            onClick={() => scrollToFaq('Cây Trong Nhà')}
            className="text-left bg-surface-container-lowest border border-outline-variant rounded-lg p-6 flex flex-col gap-3 h-full hover:border-primary transition-colors"
          >
            <div className="w-11 h-11 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
              <Icon name="water_drop" className="text-[22px]" />
            </div>
            <h3 className="font-title text-label-lg text-on-surface">Hướng Dẫn Chăm Sóc Cây</h3>
            <p className="font-body text-body-md text-on-surface-variant">
              Tra cứu lịch tưới, ánh sáng theo từng loại cây.
            </p>
          </button>

          <button
            type="button"
            onClick={() => {
              setSearchQuery('bảo hành')
              scrollToFaq('Tất cả')
            }}
            className="text-left bg-surface-container-lowest border border-outline-variant rounded-lg p-6 flex flex-col gap-3 h-full hover:border-primary transition-colors"
          >
            <div className="w-11 h-11 rounded-full bg-tertiary-container text-on-tertiary-container flex items-center justify-center shrink-0">
              <Icon name="verified_user" className="text-[22px]" />
            </div>
            <h3 className="font-title text-label-lg text-on-surface">Bảo Hành &amp; Đổi Trả Cây</h3>
            <p className="font-body text-body-md text-on-surface-variant">
              Chính sách 1 đổi 1 trong 7 ngày nếu cây hư hỏng khi vận chuyển.
            </p>
          </button>

          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event('open-chatbot'))}
            className="text-left bg-surface-container-lowest border border-outline-variant rounded-lg p-6 flex flex-col gap-3 h-full hover:border-primary transition-colors"
          >
            <div className="w-11 h-11 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
              <Icon name="auto_awesome" className="text-[22px]" />
            </div>
            <h3 className="font-title text-label-lg text-on-surface">
              Tư Vấn Chọn Cây Hợp Không Gian
            </h3>
            <p className="font-body text-body-md text-on-surface-variant">
              Gợi ý cây theo phòng ngủ, văn phòng, ban công qua Aether AI.
            </p>
          </button>
        </div>
      </section>

      {/* 3. Interactive Plant Care Troubleshooting Section */}
      <section
        aria-labelledby="heading-faq"
        className="max-w-7xl mx-auto px-gutter-md lg:px-page-margin py-gutter-xl"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column */}
          <aside className="lg:col-span-4 flex flex-col gap-5 bg-surface-container-low border border-outline-variant rounded-xl p-6">
            <div>
              <h2 className="font-headline text-headline-md text-on-surface">Chủ Đề Chăm Sóc</h2>
              <p className="font-body text-body-md text-on-surface-variant mt-1">
                Chọn danh mục cây hoặc chậu để lọc câu hỏi thường gặp.
              </p>
            </div>

            <div role="group" aria-label="Lọc câu hỏi theo danh mục" className="flex flex-col gap-2.5">
              {TOPICS.map((t) => {
                const active = activeTopic === t.label
                return (
                  <button
                    key={t.label}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setActiveTopic(t.label)}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-lg font-label text-label-lg transition-colors ${
                      active
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface-container-lowest border border-outline-variant text-on-surface hover:border-primary'
                    }`}
                  >
                    <span>{t.display}</span>
                    <Icon
                      name={t.icon}
                      className={`text-[18px] ${active ? 'text-on-primary' : 'text-on-surface-variant'}`}
                    />
                  </button>
                )
              })}
            </div>
          </aside>

          {/* Right Column */}
          <div className="lg:col-span-8 flex flex-col gap-5">
            <div className="flex items-center justify-between gap-4">
              <h2
                id="heading-faq"
                className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface"
              >
                Câu Hỏi Thường Gặp
              </h2>
              <span className="font-body text-body-md text-on-surface-variant tabular-nums">
                {filteredFaqs.length} câu hỏi
              </span>
            </div>

            {filteredFaqs.length > 0 ? (
              <div className="flex flex-col gap-3.5">
                {filteredFaqs.map((item) => (
                  <details
                    key={item.id}
                    open={item.defaultOpen}
                    className="group bg-surface-container-lowest border border-outline-variant rounded-lg p-5"
                  >
                    <summary className="flex items-center justify-between gap-4 cursor-pointer list-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-[8px]">
                      <div className="flex flex-col gap-1">
                        <span className="font-label text-label-md text-secondary">
                          {item.category}
                        </span>
                        <span className="font-title text-title-md text-on-surface">
                          {item.question}
                        </span>
                      </div>
                      <Icon
                        name="expand_more"
                        className="text-on-surface-variant shrink-0 transition-transform duration-state-change group-open:rotate-180"
                      />
                    </summary>
                    <div className="pt-4 mt-4 border-t border-outline-variant">
                      <p className="font-body text-body-md text-on-surface-variant text-pretty">
                        {item.answer}
                      </p>
                    </div>
                  </details>
                ))}
              </div>
            ) : (
              <div className="py-10 px-6 text-center flex flex-col items-center gap-3 bg-surface-container-low border border-outline-variant rounded-lg">
                <Icon name="search_off" className="text-primary text-[32px]" />
                <p className="font-body text-body-md text-on-surface-variant">
                  Chưa tìm thấy câu hỏi phù hợp với từ khóa của bạn.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('')
                    setActiveTopic('Tất cả')
                  }}
                  className="px-4 py-2 rounded-full bg-primary text-on-primary font-label text-label-md"
                >
                  Xem tất cả câu hỏi
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 4. Bottom Support Ticket / Guarantee Banner */}
      <section
        aria-label="Liên hệ chuyên gia cây cảnh"
        className="max-w-7xl mx-auto px-gutter-md lg:px-page-margin py-gutter-lg pb-gutter-xl"
      >
        <div className="bg-primary-container border border-outline-variant rounded-xl p-8 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4 max-w-2xl">
            <span className="w-12 h-12 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0">
              <Icon name="spa" className="text-[24px]" />
            </span>
            <div className="flex flex-col gap-1.5">
              <h2 className="font-headline text-headline-md text-on-primary-container">
                Chuyên Gia Cây Cảnh Luôn Sẵn Sàng
              </h2>
              <p className="font-body text-body-lg text-on-primary-container text-pretty">
                Chưa tìm thấy câu trả lời? Gửi yêu cầu hỗ trợ hoặc chat trực tiếp với chuyên gia cây cảnh.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/contact')}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-primary text-on-primary hover:bg-secondary transition-colors font-label text-label-lg"
            >
              <Icon name="mail" className="text-[18px]" />
              <span>Gửi Yêu Cầu</span>
            </button>

            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event('open-chatbot'))}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full border border-primary bg-surface-container-lowest text-primary hover:bg-secondary-container transition-colors font-label text-label-lg"
            >
              <Icon name="chat" className="text-[18px]" />
              <span>Mở Chat Tư Vấn</span>
            </button>
          </div>
        </div>
      </section>
    </main>
  )
}

export default Support
