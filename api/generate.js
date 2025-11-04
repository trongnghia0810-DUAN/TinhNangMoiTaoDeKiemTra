/*
 * ĐÂY LÀ FILE MỚI.
 * Bạn phải tạo một thư mục tên là 'api' trong dự án của bạn,
 * và đặt file này vào bên trong: /api/generate.js
 * Vercel sẽ tự động biến nó thành một API endpoint.
 */

export default async function handler(req, res) {
    // Chỉ cho phép phương thức POST
    if (req.method !== 'POST') {
        res.setHeader('Allow', ['POST']);
        return res.status(405).end(`Method ${req.method} Not Allowed`);
    }

    // 1. Lấy API key một cách BÍ MẬT từ biến môi trường của Vercel
    // Chúng ta sẽ cài đặt biến này trong Bảng điều khiển Vercel
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
        console.error('API key không được cấu hình trên máy chủ.');
        return res.status(500).json({ error: 'Lỗi cấu hình máy chủ: Thiếu API key.' });
    }

    // 2. Xây dựng URL thật của Google API (với key bí mật)
    const googleApiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`;

    // 3. Lấy payload (systemPrompt, userQuery) từ file index.html gửi lên
    const clientPayload = req.body;

    try {
        // 4. Gọi đến Google API từ MÁY CHỦ của Vercel
        const googleResponse = await fetch(googleApiUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(clientPayload), // Gửi payload của client
        });

        const data = await googleResponse.json();

        if (!googleResponse.ok) {
            // Nếu Google báo lỗi, gửi lỗi đó về cho client
            console.error('Lỗi từ Google API:', data);
            return res.status(googleResponse.status).json(data);
        }

        // 5. Gửi kết quả thành công từ Google về lại cho file index.html
        return res.status(200).json(data);

    } catch (error) {
        console.error('Lỗi máy chủ nội bộ (serverless function):', error);
        return res.status(500).json({ error: 'Lỗi máy chủ nội bộ khi gọi Google API.' });
    }
}