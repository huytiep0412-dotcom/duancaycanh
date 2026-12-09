import { Link } from 'react-router-dom'
import Icon from '../Icon/Icon'

const FEATURES = [
  {
    icon: 'menu_book',
    iconBg: 'bg-secondary-container text-on-secondary-container',
    title: 'Hướng dẫn chăm sóc chi tiết',
    desc: 'Tặng kèm thẻ hướng dẫn ánh sáng, lịch tưới nước và dinh dưỡng riêng cho từng loại cây.',
  },
  {
    icon: 'package_2',
    iconBg: 'bg-tertiary-container text-on-tertiary-container',
    title: 'Đóng gói an toàn',
    desc: 'Cố định bầu đất và bọc chống sốc 3 lớp cho chậu gốm sứ, bảo hành 1 đổi 1 nếu hư hại khi vận chuyển.',
  },
  {
    icon: 'chair',
    iconBg: 'bg-secondary-container text-on-secondary-container',
    title: 'Tư vấn chọn cây theo không gian',
    desc: 'Đội ngũ chuyên gia gợi ý giống cây và chất liệu chậu hài hòa với ánh sáng, nội thất căn hộ.',
  },
]

function CareGuide() {
  return (
    <section
      id="huong-dan"
      aria-labelledby="heading-cam-ket"
      className="bg-surface-container-low border-t border-outline-variant py-gutter-xl lg:py-section"
    >
      <div className="max-w-7xl mx-auto px-gutter-md lg:px-page-margin">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div className="max-w-2xl">
            <h2
              id="heading-cam-ket"
              className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface"
            >
              Đồng Hành Cùng Khu Vườn Của Bạn
            </h2>
            <p className="font-body text-body-md text-on-surface-variant mt-2">
              Mỗi chậu cây rời vườn Aether đều được chăm chút từ giá thể đến hướng dẫn thích nghi không gian mới.
            </p>
          </div>
          <Link
            to="/ho-tro"
            className="inline-flex items-center gap-1.5 font-label text-label-lg text-primary hover:text-secondary underline underline-offset-4 shrink-0"
          >
            <span>Xem trung tâm chăm sóc</span>
            <Icon name="arrow_forward" className="text-[18px]" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {FEATURES.map((item) => (
            <article
              key={item.title}
              className="bg-surface-container-lowest border border-outline-variant rounded-lg p-6 flex flex-col gap-3 h-full"
            >
              <header className="flex items-center gap-3">
                <div
                  className={`w-11 h-11 rounded-full ${item.iconBg} flex items-center justify-center shrink-0`}
                >
                  <Icon name={item.icon} className="text-[22px]" />
                </div>
                <h3 className="font-title text-title-lg text-on-surface text-balance">
                  {item.title}
                </h3>
              </header>
              <p className="font-body text-body-md text-on-surface-variant text-pretty">
                {item.desc}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

export default CareGuide
