import { useState } from 'react'
import { Link } from 'react-router-dom'
import blogPlantCare from '../../assets/images/blog_plant_care.png'
import blogIndoorGarden from '../../assets/images/blog_indoor_garden.png'
import blogSucculent from '../../assets/images/blog_succulent.png'
import blogRepotting from '../../assets/images/blog_repotting.png'
import Icon from '../Icon/Icon'

const blogPosts = [
  {
    id: 1,
    category: 'Chăm Sóc Cây',
    title: 'Nghệ Thuật Tưới Nước Đúng Cách Cho Cây Trong Nhà',
    excerpt:
      'Khám phá cách cân bằng độ ẩm giúp bộ rễ khỏe mạnh và giữ tán lá luôn xanh mướt quanh năm.',
    image: blogPlantCare,
    author: 'Minh Anh',
    date: '23 Th5 2026',
    readTime: '5 phút đọc',
  },
  {
    id: 2,
    category: 'Vườn Trong Nhà',
    title: 'Kiến Tạo Góc Xanh Thư Giãn Trong Căn Hộ Thành Thị',
    excerpt:
      'Cách phối hợp chiều cao tán lá và ánh sáng tự nhiên để phòng khách tràn đầy sức sống.',
    image: blogIndoorGarden,
    author: 'Thảo Vy',
    date: '19 Th5 2026',
    readTime: '6 phút đọc',
  },
  {
    id: 3,
    category: 'Sen Đá & Xương Rồng',
    title: 'Hiểu Về Sen Đá Và Bí Quyết Chọn Giá Thể Thoát Nước',
    excerpt:
      'Những nguyên tắc cơ bản giúp sen đá lên màu đẹp và không bị úng rễ vào mùa mưa.',
    image: blogSucculent,
    author: 'Hoàng Nam',
    date: '14 Th5 2026',
    readTime: '4 phút đọc',
  },
  {
    id: 4,
    category: 'Mẹo Làm Vườn',
    title: 'Hướng Dẫn Sang Chậu Nhẹ Nhàng Không Làm Sốc Cây',
    excerpt:
      'Nhận biết thời điểm cây cần không gian mới và các bước thay chậu gốm chuẩn chuyên gia.',
    image: blogRepotting,
    author: 'Minh Anh',
    date: '10 Th5 2026',
    readTime: '5 phút đọc',
  },
]

function Blog() {
  const [liked, setLiked] = useState({})
  const [saved, setSaved] = useState({})

  return (
    <section
      id="blog"
      aria-labelledby="heading-blog"
      className="max-w-7xl mx-auto px-gutter-md lg:px-page-margin py-gutter-xl lg:py-section"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div className="max-w-2xl">
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-md mb-3">
            Tạp Chí Thực Vật
          </span>
          <h2
            id="heading-blog"
            className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface"
          >
            Góc Chia Sẻ Kiến Thức Cây Xanh
          </h2>
          <p className="font-body text-body-md text-on-surface-variant mt-2">
            Tổng hợp bài viết thực tế từ đội ngũ kỹ sư nông nghiệp và người yêu cây tại Aether.
          </p>
        </div>
        <Link
          to="/ho-tro"
          className="inline-flex items-center gap-1.5 font-label text-label-lg text-primary hover:text-secondary underline underline-offset-4 shrink-0"
        >
          <span>Hỏi đáp chăm sóc</span>
          <Icon name="arrow_forward" className="text-[18px]" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
        {blogPosts.map((post) => (
          <article
            key={post.id}
            className="group bg-surface-container-lowest border border-outline-variant rounded-lg overflow-hidden flex flex-col h-full transition-shadow duration-surface-enter hover:shadow-md"
          >
            <Link to="/ho-tro" className="block aspect-[4/3] bg-surface-container-low overflow-hidden">
              <img
                src={post.image}
                alt={post.title}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-surface-enter group-hover:scale-105"
              />
            </Link>

            <div className="p-4 flex flex-col flex-1 gap-2.5">
              <span className="font-label text-label-md text-secondary">{post.category}</span>
              <h3 className="font-title text-title-md text-on-surface group-hover:text-primary transition-colors line-clamp-2">
                <Link to="/ho-tro">{post.title}</Link>
              </h3>
              <p className="font-body text-body-md text-on-surface-variant line-clamp-2">
                {post.excerpt}
              </p>

              <div className="mt-auto pt-3 border-t border-outline-variant flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-7 h-7 rounded-full bg-secondary-container text-primary flex items-center justify-center font-label text-label-sm shrink-0">
                    {post.author
                      .split(' ')
                      .map((n) => n[0])
                      .join('')}
                  </span>
                  <div className="min-w-0">
                    <div className="font-label text-label-md text-on-surface truncate">
                      {post.author}
                    </div>
                    <div className="font-body text-label-sm text-outline truncate">
                      {post.date} · {post.readTime}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    aria-label="Thích bài viết"
                    onClick={() => setLiked((prev) => ({ ...prev, [post.id]: !prev[post.id] }))}
                    className={`w-8 h-8 rounded-full inline-flex items-center justify-center transition-colors ${
                      liked[post.id]
                        ? 'text-terracotta bg-tertiary-container'
                        : 'text-on-surface-variant hover:bg-surface-container-low'
                    }`}
                  >
                    <Icon name="favorite" className="text-[18px]" />
                  </button>
                  <button
                    type="button"
                    aria-label="Lưu bài viết"
                    onClick={() => setSaved((prev) => ({ ...prev, [post.id]: !prev[post.id] }))}
                    className={`w-8 h-8 rounded-full inline-flex items-center justify-center transition-colors ${
                      saved[post.id]
                        ? 'text-primary bg-secondary-container'
                        : 'text-on-surface-variant hover:bg-surface-container-low'
                    }`}
                  >
                    <Icon name="bookmark" className="text-[18px]" />
                  </button>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

export default Blog
