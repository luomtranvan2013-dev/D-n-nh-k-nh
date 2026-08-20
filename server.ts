import express, { Request, Response } from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialized Gemini AI client
let aiClient: GoogleGenAI | null = null;

function getGenAI(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY is not configured in environment variables');
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build'
        }
      }
    });
  }
  return aiClient;
}

// ----------------------------------------------------
// API ROUTES
// ----------------------------------------------------

// 1. Health check
app.get('/api/health', (req: Request, res: Response) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'Smart IoT Greenhouse Hub',
    capabilities: ['telemetry', 'rules', 'smart-schedule', 'gemini-ai']
  });
});

// 2. Gemini AI Smart Agricultural Advisor
app.post('/api/ai/advise', async (req: Request, res: Response) => {
  try {
    const { question, zone, profile, sensorData, scheduleInfo } = req.body;

    const ai = getGenAI();

    const systemPrompt = `Bạn là Trợ lý Chuyên gia Nông nghiệp Công nghệ cao & Hệ thống IoT Nhà Kính Thông Minh (AI Smart Greenhouse Agronomist).
Nhiệm vụ của bạn là:
1. Phân tích số liệu cảm biến hiện tại (nhiệt độ, độ ẩm không khí, độ ẩm đất, mực nước bồn, ánh sáng, CO2).
2. Đối chiếu với Hồ sơ Cây trồng (Plant Profile) và Lịch tưới 7 ngày.
3. Đưa ra câu trả lời trực tiếp, súc tích, chuyên nghiệp bằng tiếng Việt.
4. Trả lời câu hỏi người dùng, giải thích lý do hệ thống NÊN hoặc KHÔNG NÊN tưới vào lúc này, cùng lời khuyên canh tác (dinh dưỡng, phòng trừ nấm bệnh, điều chỉnh quạt/phun sương).
5. Luôn ghi nhớ: Các quy tắc an toàn (chống úng, chống cạn bồn, chống sốc nhiệt) luôn được ưu tiên hàng đầu.`;

    const userMessage = `Câu hỏi của người dùng: "${question || 'Hôm nay cây có cần tưới không và môi trường nhà kính hiện tại ra sao?'}"

DỮ LIỆU HIỆN TẠI TỪ CẢM BIẾN & HỆ THỐNG:
- Khu vực: ${zone?.name || 'Khu A'} (Cây: ${profile?.name || 'Cà chua'}, Giống: ${profile?.variety || 'F1'}, Giai đoạn: ${profile?.stage || 'Nuôi quả'})
- Độ ẩm đất thực tế: ${zone?.soilMoisture ?? sensorData?.soilMoisture ?? 58}% (Ngưỡng: Min ${profile?.minSoilMoisture ?? 45}% | Target ${profile?.targetSoilMoisture ?? 65}% | Max ${profile?.maxSoilMoisture ?? 80}%)
- Nhiệt độ không khí: ${sensorData?.airTemp ?? 28.4}°C (Tối ưu: ${profile?.idealTempMin ?? 20}°C - ${profile?.idealTempMax ?? 30}°C)
- Độ ẩm không khí: ${sensorData?.airHumidity ?? 71}% (Tối ưu: ${profile?.idealHumidityMin ?? 55}% - ${profile?.idealHumidityMax ?? 75}%)
- Mực nước bồn tưới: ${sensorData?.waterTankLevel ?? 80}%
- Cường độ ánh sáng: ${sensorData?.lightLux ?? 45000} Lux
- Nồng độ CO2: ${sensorData?.co2Ppm ?? 680} ppm
- Lần tưới gần nhất: ${zone?.lastWateredTime ? new Date(zone.lastWateredTime).toLocaleTimeString('vi-VN') : 'Cách đây 3 giờ'}
- Kế hoạch lịch hôm nay: ${scheduleInfo || 'Lịch 06:00 tưới nước, 17:00 kiểm tra độ ẩm'}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: userMessage,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.7,
      }
    });

    const replyText = response.text || 'Hệ thống đang hoạt động bình thường, các chỉ số môi trường nằm trong giới hạn cho phép.';

    res.json({
      success: true,
      advice: replyText,
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    console.error('Gemini AI Advise Error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Lỗi khi gọi Gemini AI',
      advice: 'Không thể kết nối dịch vụ AI. Tuy nhiên, hệ thống tưới tự động cục bộ vẫn hoạt động dựa trên các quy tắc an toàn đã cài đặt.'
    });
  }
});

// 3. Gemini AI Plant Health Diagnosis
app.post('/api/ai/diagnose', async (req: Request, res: Response) => {
  try {
    const { symptoms, plantName, growthStage } = req.body;
    const ai = getGenAI();

    const prompt = `Chẩn đoán tình trạng cây trồng trong nhà kính thông minh:
- Cây: ${plantName || 'Cà chua'}
- Giai đoạn: ${growthStage || 'Phát triển'}
- Triệu chứng quan sát được: "${symptoms}"

Hãy đưa ra:
1. Nguyên nhân khả dĩ nhất (thiếu nước, úng rễ, thiếu vi lượng, sâu nấm bệnh, sốc nhiệt).
2. Hành động khắc phục ngay lập tức (điều chỉnh lưu lượng tưới, tăng/giảm chu kỳ quạt gió, bổ sung dinh dưỡng A/B).
3. Đề xuất thông số cảm biến cần theo dõi kỹ.
Trả lời bằng tiếng Việt, dạng danh sách gạch đầu dòng rõ ràng, súc tích.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        systemInstruction: 'Bạn là chuyên gia bệnh học thực vật và điều khiển vi khí hậu nhà kính.',
        temperature: 0.6,
      }
    });

    res.json({
      success: true,
      diagnosis: response.text,
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    console.error('Gemini AI Diagnosis Error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Lỗi khi chẩn đoán AI',
      diagnosis: 'Gợi ý chung: Vui lòng kiểm tra độ ẩm đất dưới đáy chậu và thông gió nếu phát hiện triệu chứng bất thường.'
    });
  }
});

// 4. Gemini AI Active Early Pest & Disease Warning and IPM Prevention Plan
app.post('/api/ai/pest-warning', async (req: Request, res: Response) => {
  try {
    const { sensorData, selectedZone, profile, threats, vpdKpa, dewPoint, customNote } = req.body;
    const ai = getGenAI();

    const systemPrompt = `Bạn là Chuyên gia Cấp cao về Bệnh học Thực vật & Quản lý Dịch hại Tổng hợp (IPM - Integrated Pest Management) trong Nhà kính Công nghệ cao.
Nhiệm vụ của bạn là đưa ra Báo cáo Cảnh Báo Sớm Sâu Bệnh & Phác Đồ Phòng Trừ Chủ Động dựa trên dữ liệu vi khí hậu IoT thời gian thực.
Nguyên tắc:
- Ưu tiên 100% các biện pháp phòng trừ sinh học hữu cơ, an toàn sinh học (Trichoderma, Bacillus, Nano bạc, Dầu Neem, bẫy dính vàng, thiên địch).
- Đưa ra hướng dẫn cụ thể về can thiệp phần cứng IoT (quạt thông gió, phun sương hạ nhiệt, điều chỉnh chu kỳ tưới) để phá vỡ môi trường thuận lợi của nấm khuẩn và côn trùng gây hại.
- Trả lời bằng tiếng Việt chuyên nghiệp, cấu trúc rõ ràng với các đề mục dễ đọc.`;

    const userPrompt = `Hãy phân tích nguy cơ sâu bệnh sớm và lập phác đồ phòng ngừa cho nhà kính:

THÔNG SỐ VI KHÍ HẬU THỜI GIAN THỰC:
- Nhiệt độ không khí: ${sensorData?.airTemp ?? 28.5}°C
- Độ ẩm không khí: ${sensorData?.airHumidity ?? 75}%
- Áp suất hơi bão hòa thiếu hụt (VPD): ${vpdKpa ?? 0.8} kPa
- Điểm sương (Dew Point): ${dewPoint ?? 22.1}°C (Chênh lệch nhiệt độ - điểm sương: ${((sensorData?.airTemp ?? 28.5) - (dewPoint ?? 22.1)).toFixed(1)}°C)
- Khu vực trọng điểm: ${selectedZone?.name || 'Khu A'} (Cây: ${profile?.name || 'Cà chua'}, Giai đoạn: ${profile?.stage || 'Nuôi quả'})
- Độ ẩm đất hiện tại: ${selectedZone?.soilMoisture ?? sensorData?.soilMoisture ?? 60}% (Tối đa an toàn: ${profile?.maxSoilMoisture ?? 80}%)
- Cường độ sáng: ${sensorData?.lightLux ?? 35000} Lux
- Nồng độ CO2: ${sensorData?.co2Ppm ?? 650} ppm
${customNote ? `- Ghi chú quan sát từ nhà vườn: "${customNote}"` : ''}

CÁC MỐI NGUY HIỂM ĐƯỢC TÍNH TOÁN:
${Array.isArray(threats) ? threats.map((t: any) => `+ ${t.name} (${t.scientificName}): Mức rủi ro ${t.riskLevel} (${t.riskScore}%). Lý do: ${t.currentMatchReason}`).join('\n') : 'Đang ở mức an toàn.'}

YÊU CẦU ĐẦU RA:
1. 📋 ĐÁNH GIÁ NGUY CƠ VI KHÍ HẬU TRONG 24-48 GIỜ TỚI (Nhiệt ẩm, VPD và nguy cơ đọng sương/bùng phát bào tử).
2. 🛡️ PHÁC ĐỒ PHÒNG TRỪ SINH HỌC & HỮU CƠ (Tên hoạt chất vi sinh/thảo mộc, liều lượng, thời điểm phun tốt nhất).
3. ⚙️ HÀNH ĐỘNG TỰ ĐỘNG HÓA THIẾT BỊ IOT ĐỀ XUẤT (Cài đặt quạt thông gió, phun sương, lịch tưới để chủ động dập tắt mầm bệnh).
4. 🔍 DẤU HIỆU NHẬN BIẾT SỚM KHI THĂM VƯỜN (Vị trí lá non/già, mặt dưới lá, gốc rễ).`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.6,
      }
    });

    res.json({
      success: true,
      analysis: response.text,
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    console.error('Gemini AI Pest Warning Error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Lỗi khi phân tích cảnh báo sâu bệnh',
      analysis: 'Không thể kết nối AI. Khuyến nghị cơ bản: Duy trì quạt thông gió để giữ độ ẩm không khí dưới 75%, tránh tưới đọng nước trên tán lá vào buổi chiều tối.'
    });
  }
});

// ----------------------------------------------------
// VITE / STATIC SERVING
// ----------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🌿 Smart IoT Greenhouse Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
