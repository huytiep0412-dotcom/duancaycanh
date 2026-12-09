import { Link } from 'react-router-dom'
import heroPlant from '../../assets/images/hero_plant.png'
import Icon from '../Icon/Icon'

function Hero() {
  return (
    <section
      id="trang-chu"
      className="max-w-7xl mx-auto px-gutter-md lg:px-page-margin py-gutter-lg lg:py-gutter-xl"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center bg-surface-container-low border border-outline-variant rounded-xl p-6 sm:p-10 lg:p-14">
        <div className="lg:col-span-6 flex flex-col items-start gap-6">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-md">
            <Icon name="spa" className="text-[16px]" />
            <span>Bộ Sưu Tập Mùa Mới 2026</span>
          </span>

          <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-primary text-balance">
            Mang Thiên Nhiên Vào Không Gian Sống
          </h1>

          <p className="font-body text-body-lg text-on-surface-variant max-w-prose text-pretty">
            Tuyển chọn cây cảnh nội thất, bonsai nghệ thuật và chậu thiết kế cao cấp.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link
              id="explore-btn"
              to="/products"
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-primary text-on-primary hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change font-label text-label-lg"
            >
              <span>Khám Phá Ngay</span>
              <Icon name="arrow_forward" className="text-[18px]" />
            </Link>

            <Link
              to="/ho-tro"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full border border-outline-variant bg-surface-container-lowest text-on-surface hover:border-primary hover:bg-secondary-container transition-colors duration-state-change font-label text-label-lg"
            >
              <span>Hướng dẫn chăm sóc</span>
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="aspect-[4/3] w-full rounded-lg overflow-hidden border border-outline-variant bg-surface-container-lowest">
            <img
              src={heroPlant}
              alt="Cây cảnh nội thất Aether trong chậu gốm tại không gian phòng khách tràn ngập ánh sáng"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  )
}

export default Hero
