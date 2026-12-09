import { Link } from 'react-router-dom'
import Icon from '../../components/Icon/Icon'

function NotFound() {
  return (
    <main className="flex-1 flex items-center justify-center px-gutter-md py-20">
      <div className="max-w-lg w-full text-center bg-surface-container-lowest border border-outline-variant rounded-2xl p-8 sm:p-10 shadow-sm flex flex-col items-center gap-5">
        <span className="w-16 h-16 rounded-full bg-secondary-container text-primary inline-flex items-center justify-center">
          <Icon name="eco" className="text-[32px]" />
        </span>

        <div className="flex flex-col gap-2">
          <span className="font-label text-label-md uppercase tracking-widest text-secondary">
            404 — Không tìm thấy trang
          </span>
          <h1 className="font-display text-headline-lg text-primary">
            Trang này không tồn tại
          </h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Có vẻ đường dẫn bạn truy cập đã bị thay đổi hoặc không còn khả dụng. Hãy quay lại khu vườn Aether để tiếp tục khám phá nhé.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-on-primary hover:bg-secondary font-label text-label-lg transition-colors"
          >
            <Icon name="home" className="text-[18px]" />
            <span>Về trang chủ</span>
          </Link>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-outline-variant text-on-surface hover:border-primary font-label text-label-lg transition-colors"
          >
            <Icon name="storefront" className="text-[18px]" />
            <span>Xem sản phẩm</span>
          </Link>
        </div>
      </div>
    </main>
  )
}

export default NotFound
