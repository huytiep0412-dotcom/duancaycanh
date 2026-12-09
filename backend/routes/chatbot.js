const express = require('express');
const router = express.Router();
const { GoogleGenerativeAI } = require('@google/generative-ai');
const { query } = require('../db');
require('dotenv').config();

const modelName = "gemini-3.5-flash";
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

router.post('/chat', async (req, res) => {
  const { message, history } = req.body;

  try {
    const productsResult = await query(`
      SELECT 
        s.id,
        s.ten_san_pham,
        s.gia_ban,
        d.ten_danh_muc,
        (
          SELECT a.duong_dan_anh
          FROM AnhSanPham a
          WHERE a.id_san_pham = s.id
          ORDER BY a.la_anh_chinh DESC, a.id ASC
          LIMIT 1
        ) AS anh_bia
      FROM SanPham s 
      JOIN DanhMuc d ON s.id_danh_muc = d.id 
      WHERE s.trang_thai NOT IN ('Ẩn', 'Hết hàng')
    `);

    const allProducts = productsResult.recordset;

    const productList = allProducts.map(p =>
      `- ${p.ten_san_pham} (Loại: ${p.ten_danh_muc}, Giá: ${Number(p.gia_ban).toLocaleString('vi-VN')}đ)`
    ).join('\n');

    const systemContext = `Bạn là nhân viên tư vấn ảo độc quyền của Aether Plant Shop. Chỉ trả lời trong phạm vi 80 chữ.

Danh sách sản phẩm:
${productList}

QUY TẮC BẮT BUỘC:
1. CHỈ tư vấn về cây có trong danh sách trên và ghi ĐÚNG tên sản phẩm như trong danh sách. Không có thì báo chưa có và gợi ý cây tương tự trong danh sách.
2. TUYỆT ĐỐI KHÔNG trả lời câu hỏi ngoài lề (địa danh, trường học, thời tiết, toán, code, xã hội...).
3. Nếu khách hỏi ngoài lề, PHẢI trả lời duy nhất câu sau: "Xin lỗi, em là trợ lý ảo của Aether Plant Shop nên chỉ có thể giúp anh/chị tư vấn về các sản phẩm cây cảnh của shop thôi ạ. Anh/chị có cần em hỗ trợ tìm loại cây nào không?"
4. Trả lời thân thiện, ngắn gọn bằng tiếng Việt.`;

    const strictModel = genAI.getGenerativeModel({
      model: modelName,
      systemInstruction: systemContext,
      generationConfig: { temperature: 0.0 }
    });

    let validHistory = [];
    if (history && Array.isArray(history)) {
      history.forEach((item, index) => {
        if (index % 2 === 0 && item.role === 'user') validHistory.push(item);
        if (index % 2 === 1 && item.role === 'model') validHistory.push(item);
      });
      if (validHistory.length > 0 && validHistory[validHistory.length - 1].role === 'user') {
        validHistory.pop();
      }
    }

    const chat = strictModel.startChat({ history: validHistory });
    const result = await chat.sendMessage(message);
    const response = await result.response;
    const replyText = response.text();

    // Tìm các sản phẩm được AI nhắc tên trong câu trả lời để gửi kèm ảnh & link
    let scanText = replyText.toLowerCase();
    const matchedWithPos = [];
    const sortedByNameLen = [...allProducts].sort(
      (a, b) => (b.ten_san_pham?.length || 0) - (a.ten_san_pham?.length || 0)
    );

    for (const p of sortedByNameLen) {
      const nameLower = (p.ten_san_pham || '').trim().toLowerCase();
      if (!nameLower) continue;
      const pos = scanText.indexOf(nameLower);
      if (pos !== -1) {
        matchedWithPos.push({
          pos,
          product: {
            id: p.id,
            ten_san_pham: p.ten_san_pham,
            gia_ban: p.gia_ban,
            ten_danh_muc: p.ten_danh_muc,
            anh_bia: p.anh_bia || null
          }
        });
        // Đánh dấu vùng đã khớp để tránh tên ngắn trùng vào tên dài
        scanText = scanText.slice(0, pos) + ' '.repeat(nameLower.length) + scanText.slice(pos + nameLower.length);
      }
    }

    const matchedProducts = matchedWithPos
      .sort((a, b) => a.pos - b.pos)
      .slice(0, 6)
      .map(item => item.product);

    res.json({ text: replyText, products: matchedProducts });
  } catch (error) {
    console.error('SERVER Gemini Error:', error.message);
    res.status(500).json({ error: 'Chatbot đang bận một chút!' });
  }
});

module.exports = router;