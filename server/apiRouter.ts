import { Router, Request, Response } from 'express';
import { GoogleGenAI } from '@google/genai';

const router = Router();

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
router.get('/health', (req: Request, res: Response) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'Smart IoT Greenhouse Hub',
    platform: 'Vercel / Cloud Run',
    capabilities: ['telemetry', 'rules', 'smart-schedule', 'gemini-ai', 'national-agri-checkbot']
  });
});

// 2. Gemini AI Smart Agricultural Advisor
router.post('/ai/advise', async (req: Request, res: Response) => {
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
router.post('/ai/diagnose', async (req: Request, res: Response) => {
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
router.post('/ai/pest-warning', async (req: Request, res: Response) => {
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

// 5. Gemini AI National Agricultural Crop Lookup & Parameter Extraction (Checkbot Thêm Cây Tùy Ý)
router.post('/ai/national-crop-lookup', async (req: Request, res: Response) => {
  try {
    const { cropQuery, varietyHint, stageHint, cultivationMethod, region } = req.body;
    const ai = getGenAI();

    const systemPrompt = `Bạn là Chuyên gia Cấp cao về Khoa học Cây trồng & Trưởng nhóm Dữ liệu Nông nghiệp Quốc gia Việt Nam (Trung tâm Khuyến Nông Quốc Gia, Viện Khoa học Nông nghiệp Việt Nam VAAS, Viện Nghiên cứu Rau Quả).
Nhiệm vụ của bạn là:
Khi người dùng nhập tên bất kỳ loại cây trồng nào (ví dụ: "Dưa lưới Huỳnh Long", "Hoa lan Hồ Điệp", "Cây Sầu Riêng con", "Rau bina Chân Vịt", "Ớt hiểm", "Nấm đùi gà", "Cây dâu tây New Zealand", "Cà chua bi", "Cây trà hoa vàng", v.v.), bạn hãy tra cứu và đối chiếu với Quy chuẩn kỹ thuật Quốc gia (TCVN / QCVN) và Hướng dẫn Kỹ thuật Khuyến Nông để trích xuất đầy đủ thông số nông học chính xác nhất cho hệ thống IoT nhà kính thông minh.

BẮT BUỘC TRẢ VỀ ĐỊNH DẠNG JSON HỢP LỆ THEO SCHEMA SAU (Không thêm bất kỳ văn bản nào ngoài khối JSON):
{
  "name": "Tên cây trồng tiếng Việt chuẩn",
  "scientificName": "Tên khoa học (Danh pháp Latin)",
  "variety": "Giống hoặc phân loại phù hợp (ví dụ: Huỳnh Long F1 / Đài Loan / Ri6...)",
  "stage": "vegetative",
  "cycleDays": 85,
  "minSoilMoisture": 50,
  "targetSoilMoisture": 68,
  "maxSoilMoisture": 82,
  "idealTempMin": 22,
  "idealTempMax": 32,
  "idealHumidityMin": 55,
  "idealHumidityMax": 75,
  "targetVpdMin": 0.8,
  "targetVpdMax": 1.2,
  "baseWaterMl": 350,
  "recommendedWateringsPerDay": 2,
  "minRestMinutes": 120,
  "fertilizerPlan": "Công thức dinh dưỡng NPK, EC (mS/cm), pH giá thể theo chuẩn khuyến nông",
  "idealEc": "1.8 - 2.2 mS/cm",
  "idealPh": "5.8 - 6.5",
  "nationalStandardRef": "Mã quy chuẩn hoặc tài liệu tham chiếu (ví dụ: TCVN 11892-1:2017 & Hướng Dẫn Kỹ Thuật Canh Tác Cục Trồng Trọt)",
  "cultivationMethod": "Giá thể xơ dừa tưới nhỏ giọt / Thủy canh / Đất",
  "agronomicHighlights": [
    "Đặc tính sinh học 1",
    "Đặc tính sinh học 2",
    "Lưu ý canh tác quan trọng"
  ],
  "keyPestsAndDiseases": [
    "Sâu/Bệnh 1",
    "Sâu/Bệnh 2"
  ]
}`;

    const userPrompt = `Hãy tra cứu và tạo hồ sơ nông nghiệp kỹ thuật chuẩn quốc gia cho cây:
- Tên cây hoặc mô tả: "${cropQuery || 'Dưa lưới'}"
- Gợi ý giống/chủng: "${varietyHint || 'Tiêu chuẩn'}"
- Giai đoạn sinh trưởng: "${stageHint || 'Sinh trưởng'}"
- Phương pháp canh tác: "${cultivationMethod || 'Nhà kính công nghệ cao / Giá thể xơ dừa tưới nhỏ giọt'}"
- Vùng miền khí hậu: "${region || 'Toàn quốc (Bắc / Trung / Nam)'}"

Hãy trả về chính xác JSON theo schema đã hướng dẫn.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.2,
      }
    });

    let rawText = response.text || '';
    rawText = rawText.replace(/```json/gi, '').replace(/```/g, '').trim();

    const parsedData = JSON.parse(rawText);

    res.json({
      success: true,
      data: parsedData,
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    console.error('National Crop Lookup Error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Lỗi khi tra cứu dữ liệu cây trồng quốc gia',
      fallbackData: {
        name: req.body?.cropQuery || 'Cây Trồng Mới',
        scientificName: 'Plantae sp.',
        variety: 'Tiêu chuẩn F1',
        stage: 'vegetative',
        cycleDays: 90,
        minSoilMoisture: 50,
        targetSoilMoisture: 65,
        maxSoilMoisture: 80,
        idealTempMin: 20,
        idealTempMax: 30,
        idealHumidityMin: 60,
        idealHumidityMax: 80,
        targetVpdMin: 0.8,
        targetVpdMax: 1.2,
        baseWaterMl: 300,
        recommendedWateringsPerDay: 2,
        minRestMinutes: 120,
        fertilizerPlan: 'Dung dịch dinh dưỡng tổng hợp NPK 20-20-20 + Vi lượng Chelate',
        idealEc: '1.5 - 2.0 mS/cm',
        idealPh: '6.0 - 6.5',
        nationalStandardRef: 'Quy Chuẩn Kỹ Thuật Nông Nghiệp Khuyến Nông Quốc Gia',
        cultivationMethod: 'Trồng giá thể nhà màng',
        agronomicHighlights: ['Cây ưa sáng tán xạ, thông thoáng vi khí hậu'],
        keyPestsAndDiseases: ['Bọ trĩ, Bệnh phấn trắng']
      }
    });
  }
});

// 6. Gemini AI National Agriculture Status Audit (Đối Chiếu & Cập Nhật Tình Trạng Cây Theo Dữ Liệu Quốc Gia)
router.post('/ai/national-plant-audit', async (req: Request, res: Response) => {
  try {
    const { plantProfile, sensorData, zoneData, vpdKpa } = req.body;
    const ai = getGenAI();

    const systemPrompt = `Bạn là Trưởng Ban Giám Định Tình Trạng Cây Trồng & Kiểm Chuẩn Khuyến Nông Quốc Gia (Viện Khoa học Nông nghiệp Việt Nam).
Nhiệm vụ của bạn là:
Đánh giá tình trạng thực tế của cây trồng trong nhà kính IoT bằng cách so sánh số liệu cảm biến hiện tại với Dữ liệu Chuẩn Nông Nghiệp Quốc Gia của loài cây đó.

BẮT BUỘC TRẢ VỀ ĐỊNH DẠNG JSON HỢP LỆ THEO SCHEMA SAU:
{
  "healthScore": 88,
  "complianceStatus": "DAT_CHUAN",
  "growthEvaluation": "Nhận định tổng quan tình trạng phát triển của cây bằng tiếng Việt (2-3 câu súc tích)",
  "metricsComparison": [
    {
      "metric": "Độ ẩm đất",
      "actual": "58%",
      "standard": "60% - 75%",
      "status": "SLIGHT_DEV",
      "evaluation": "Hơi thấp so với mức tối ưu nuôi quả, chuẩn bị cho lệnh tưới tiếp theo"
    },
    {
      "metric": "Nhiệt độ không khí",
      "actual": "28.5°C",
      "standard": "22°C - 30°C",
      "status": "OPTIMAL",
      "evaluation": "Rất tốt cho quá trình quang hợp"
    },
    {
      "metric": "Độ ẩm không khí & VPD",
      "actual": "72% (VPD 1.05 kPa)",
      "standard": "60% - 75% (0.8 - 1.2 kPa)",
      "status": "OPTIMAL",
      "evaluation": "Áp suất hơi nước nằm hoàn hảo trong vùng đồng hóa dinh dưỡng"
    }
  ],
  "nationalStandardRef": "TCVN / Hướng Dẫn Kỹ Thuật Khuyến Nông được đối chiếu",
  "immediateInterventions": [
    "Hành động can thiệp ngay 1 (ví dụ: Bật quạt lưu thông 20 phút / Bổ sung nước 150ml)",
    "Hành động can thiệp ngay 2"
  ],
  "longTermAdvice": "Khuyến nghị chăm sóc dài hạn theo mùa vụ"
}`;

    const userPrompt = `Hãy thực hiện kiểm định & đối chiếu tình trạng sinh trưởng của cây trồng:
CÂY TRỒNG CẦN ĐỐI CHIẾU:
- Tên cây: ${plantProfile?.name || 'Cà chua Cherry'} (${plantProfile?.scientificName || 'Solanum lycopersicum'})
- Giống: ${plantProfile?.variety || 'F1'} | Giai đoạn: ${plantProfile?.stage || 'Nuôi quả'}
- Tiêu chuẩn đối chiếu: ${plantProfile?.nationalStandardRef || 'Quy chuẩn Khuyến Nông Quốc Gia'}

SỐ LIỆU ĐO THỰC TẾ TRONG NHÀ KÍNH:
- Khu vực: ${zoneData?.name || 'Khu A'}
- Độ ẩm đất hiện tại: ${zoneData?.soilMoisture ?? sensorData?.soilMoisture ?? 58}% (Chuẩn tối ưu: ${plantProfile?.targetSoilMoisture ?? 65}%, Min: ${plantProfile?.minSoilMoisture ?? 45}%, Max: ${plantProfile?.maxSoilMoisture ?? 80}%)
- Nhiệt độ không khí: ${sensorData?.airTemp ?? 28.5}°C (Chuẩn lý tưởng: ${plantProfile?.idealTempMin ?? 20}°C - ${plantProfile?.idealTempMax ?? 30}°C)
- Độ ẩm không khí: ${sensorData?.airHumidity ?? 72}% (Chuẩn lý tưởng: ${plantProfile?.idealHumidityMin ?? 55}% - ${plantProfile?.idealHumidityMax ?? 75}%)
- Chỉ số VPD: ${vpdKpa ?? 1.05} kPa (Chuẩn mục tiêu: ${plantProfile?.targetVpdMin ?? 0.8} - ${plantProfile?.targetVpdMax ?? 1.2} kPa)
- Ánh sáng: ${sensorData?.lightLux ?? 42000} Lux
- Nồng độ CO2: ${sensorData?.co2Ppm ?? 680} ppm

Hãy đối chiếu với cơ sở dữ liệu nông nghiệp quốc gia và trả về JSON chuẩn xác.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.3,
      }
    });

    let rawText = response.text || '';
    rawText = rawText.replace(/```json/gi, '').replace(/```/g, '').trim();

    const parsedAudit = JSON.parse(rawText);

    res.json({
      success: true,
      data: parsedAudit,
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    console.error('National Plant Audit Error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Lỗi khi kiểm định tình trạng cây trồng',
      fallbackData: {
        healthScore: 85,
        complianceStatus: 'DAT_CHUAN',
        growthEvaluation: 'Cây đang phát triển ổn định trong ngưỡng an toàn của Quy chuẩn Nông nghiệp Quốc gia.',
        metricsComparison: [
          {
            metric: 'Độ ẩm đất',
            actual: 'Ổn định',
            standard: '45% - 80%',
            status: 'OPTIMAL',
            evaluation: 'Nằm trong ngưỡng cấp nước phù hợp'
          }
        ],
        nationalStandardRef: 'Quy Chuẩn Kỹ Thuật Khuyến Nông Quốc Gia',
        immediateInterventions: ['Tiếp tục duy trì chế độ tưới tự động theo lịch 7 ngày'],
        longTermAdvice: 'Định kỳ vệ sinh vòi phun nhỏ giọt và kiểm tra rễ'
      }
    });
  }
});

export default router;
