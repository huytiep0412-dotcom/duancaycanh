import { Link } from 'react-router-dom'
import Icon from '../Icon/Icon'

const footerCategories = [
  { label: 'Cây Trong Nhà', category: 'Cây Trong Nhà' },
  { label: 'Cây Ngoài Trời', category: 'Cây Ngoài Trời' },
  { label: 'Sen Đá & Xương Rồng', category: 'Sen Đá & Xương Rồng' },
  { label: 'Chậu & Bình Hoa', category: 'Chậu & Bình Hoa' },
]

function Footer() {
  return (
    <footer id="lien-he" className="bg-primary text-on-primary mt-auto">
      <div className="max-w-7xl mx-auto px-gutter-md lg:px-page-margin py-14 grid grid-cols-1 md:grid-cols-12 gap-10">
        <div className="md:col-span-5 flex flex-col gap-4">
          <Link to="/" className="flex items-center gap-2.5 w-fit">
            <span className="w-8 h-8 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center">
              <Icon name="eco" className="text-[18px]" />
            </span>
            <span className="font-headline text-title-lg text-on-primary">Aether Plant Shop</span>
          </Link>
          <p className="font-body text-body-md text-primary-container max-w-sm text-pretty">
            Không gian tuyển chọn cây cảnh nội thất, bonsai nghệ thuật và chậu gốm thủ công tại TP. Hồ Chí Minh.
          </p>
          <div className="flex flex-col gap-1.5 text-body-md font-body text-primary-container pt-1">
            <span>Showroom: 142 Thảo Điền, TP. Thủ Đức, TP.HCM</span>
            <span>Hotline: 0909 450 280 · Mở cửa: 08:30 – 20:30</span>
          </div>
        </div>

        <div className="md:col-span-3 flex flex-col gap-3">
          <h3 className="font-label text-label-lg text-on-primary">Danh Mục</h3>
          <ul className="flex flex-col gap-2 text-body-md font-body text-primary-container">
            {footerCategories.map((cat) => (
              <li key={cat.label}>
                <Link
                  to="/products"
                  state={{ category: cat.category }}
                  className="hover:text-on-primary transition-colors"
                >
                  {cat.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-4 flex flex-col gap-3">
          <h3 className="font-label text-label-lg text-on-primary">Hỗ Trợ Khách Hàng</h3>
          <ul className="flex flex-col gap-2 text-body-md font-body text-primary-container">
            <li>
              <Link to="/ho-tro" className="hover:text-on-primary transition-colors">
                Hướng dẫn chăm sóc cây
              </Link>
            </li>
            <li>
              <Link to="/ho-tro" className="hover:text-on-primary transition-colors">
                Chính sách đóng gói &amp; bảo hành
              </Link>
            </li>
            <li>
              <Link to="/contact" className="hover:text-on-primary transition-colors">
                Tư vấn thiết kế mảng xanh
              </Link>
            </li>
            <li>
              <Link to="/about" className="hover:text-on-primary transition-colors">
                Về Aether Plant Shop
              </Link>
            </li>
            <li>
              <Link to="/chinh-sach-bao-mat" className="hover:text-on-primary transition-colors">
                Chính sách bảo mật
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-secondary">
        <div className="max-w-7xl mx-auto px-gutter-md lg:px-page-margin py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-label-md font-label text-primary-container">
          <span>© 2026 Aether Plant Shop. Bản quyền thuộc về Aether Botanical Studio.</span>
          <span>Chăm sóc bằng tâm huyết xanh.</span>
        </div>
      </div>
    </footer>
  )
}

export default Footer
