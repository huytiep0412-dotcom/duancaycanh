import FeaturedProducts from '../../components/FeaturedProducts/FeaturedProducts'
import Categories from '../../components/Categories/Categories'
import Icon from '../../components/Icon/Icon'

function Shop() {
  return (
    <main className="flex-1">
      <section className="bg-surface-container-low border-b border-outline-variant py-10 lg:py-14">
        <div className="max-w-7xl mx-auto px-gutter-md lg:px-page-margin flex flex-col gap-3">
          <span className="inline-flex items-center gap-1.5 w-fit px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-md">
            <Icon name="eco" className="text-[16px]" />
            <span>Cửa Hàng Aether</span>
          </span>
          <h1 className="font-display text-display-lg-mobile lg:text-headline-lg text-primary">
            Khám Phá Thế Giới Cây Xanh
          </h1>
          <p className="font-body text-body-lg text-on-surface-variant max-w-2xl">
            Tuyển chọn các dòng cây cảnh nội thất, ngoại thất và chậu gốm thủ công giúp làm dịu lành không gian sống của bạn.
          </p>
        </div>
      </section>

      <Categories />
      <FeaturedProducts />
    </main>
  )
}

export default Shop
