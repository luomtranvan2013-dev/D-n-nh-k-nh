import { SensorData, Zone, PlantProfile, PestThreat, AiPestAnalysisResult, PestRiskLevel } from '../types';

/**
 * Calculates Saturated Vapor Pressure (kPa) using Tetens equation
 */
export function getSaturatedVaporPressure(tempC: number): number {
  return 0.61078 * Math.exp((17.27 * tempC) / (tempC + 237.3));
}

/**
 * Calculates Vapor Pressure Deficit (VPD) in kPa
 */
export function calculateVPD(airTempC: number, airHumidityPercent: number): number {
  const vpsat = getSaturatedVaporPressure(airTempC);
  const vpact = vpsat * (Math.min(100, Math.max(0, airHumidityPercent)) / 100);
  const vpd = vpsat - vpact;
  return Number(Math.max(0, vpd).toFixed(2));
}

/**
 * Calculates Dew Point Temperature (°C) using Magnus-Tetens formula
 */
export function calculateDewPoint(airTempC: number, airHumidityPercent: number): number {
  const a = 17.27;
  const b = 237.7;
  const rh = Math.min(100, Math.max(1, airHumidityPercent)) / 100;
  const alpha = ((a * airTempC) / (b + airTempC)) + Math.log(rh);
  const dewPoint = (b * alpha) / (a - alpha);
  return Number(dewPoint.toFixed(1));
}

/**
 * Deep Multi-Factor Agronomic Pest & Disease Risk Engine
 */
export function evaluatePestAndDiseaseRisks(
  sensorData: SensorData,
  zones: Zone[],
  plantProfiles: PlantProfile[]
): AiPestAnalysisResult {
  const { airTemp, airHumidity } = sensorData;
  const vpd = calculateVPD(airTemp, airHumidity);
  const dewPoint = calculateDewPoint(airTemp, airHumidity);
  const tempDiffToDewPoint = airTemp - dewPoint;
  const condensationRisk = tempDiffToDewPoint <= 1.8;

  // Maximum soil moisture across active zones
  const maxSoilMoisture = zones.length > 0 ? Math.max(...zones.map(z => z.soilMoisture)) : sensorData.soilMoisture;
  const avgSoilMoisture = zones.length > 0 ? zones.reduce((acc, z) => acc + z.soilMoisture, 0) / zones.length : sensorData.soilMoisture;

  const threats: PestThreat[] = [];

  // 1. Late Blight (Mốc Sương / Sương Mai - Phytophthora infestans)
  let lateBlightScore = 15;
  let lateBlightReason = 'Điều kiện nhiệt độ và ẩm độ hiện tại ở mức an toàn.';
  if (airHumidity >= 80 && airTemp >= 16 && airTemp <= 25) {
    lateBlightScore = condensationRisk ? 92 : 78;
    lateBlightReason = `Ẩm độ không khí cao (${airHumidity}%) kết hợp nhiệt độ mát mẻ (${airTemp.toFixed(1)}°C)${condensationRisk ? ' và có nguy cơ đọng sương trên mặt lá' : ''}, cực kỳ thuận lợi cho bào tử mốc sương nảy mầm.`;
  } else if (airHumidity >= 75 && airTemp >= 18 && airTemp <= 27) {
    lateBlightScore = 55;
    lateBlightReason = `Độ ẩm (${airHumidity}%) tiệm cận ngưỡng nhạy cảm của nấm mốc sương. Cần theo dõi thông gió.`;
  }

  threats.push({
    id: 'threat-late-blight',
    name: 'Bệnh Mốc Sương & Sương Mai',
    scientificName: 'Phytophthora infestans',
    category: 'FUNGAL',
    targetHost: 'Cà chua, Dâu tây, Dưa leo',
    riskLevel: getRiskLevelFromScore(lateBlightScore),
    riskScore: lateBlightScore,
    favorableConditions: 'Ẩm độ > 80%, Nhiệt độ 16 - 24°C, Đọng sương mặt lá > 2 giờ',
    currentMatchReason: lateBlightReason,
    symptoms: [
      'Đốm màu nâu xám hình bất định trên chóp lá hoặc mép lá.',
      'Mặt dưới lá xuất hiện lớp mốc trắng mỏng như lông tơ vào sáng sớm.',
      'Thân cây có vết thâm đen lõm vào làm gãy gục cành.'
    ],
    preventiveActions: [
      'Bật quạt thông gió cưỡng bức 30-45 phút để làm khô bề mặt lá nhanh chóng.',
      'Tuyệt đối không phun sương tán lá vào chiều tối muộn.',
      'Tỉa bỏ bớt lá già sát gốc tạo khoảng hở tối thiểu 15cm so với mặt chậu.'
    ],
    organicRemedy: 'Phun phòng chế phẩm sinh học nấm đối kháng Trichoderma harzianum (nồng độ 2g/lít) hoặc dung dịch Nano Bạc hữu cơ 15ppm định kỳ 5-7 ngày/lần.',
    actuatorIntervention: {
      action: 'FAN_ON',
      description: 'Kích hoạt quạt thông gió đối lưu để giảm độ ẩm không khí xuống dưới 75%.'
    }
  });

  // 2. Powdery Mildew (Bệnh Phấn Trắng - Erysiphales)
  let powderyMildewScore = 20;
  let powderyMildewReason = 'Độ thông thoáng và ánh sáng tốt, ức chế sợi nấm phấn trắng.';
  if (airHumidity >= 60 && airHumidity <= 85 && airTemp >= 20 && airTemp <= 28 && sensorData.lightLux < 25000) {
    powderyMildewScore = 75;
    powderyMildewReason = `Nhiệt độ ấm áp (${airTemp.toFixed(1)}°C), độ ẩm trung bình (${airHumidity}%) và ánh sáng thấp tạo ổ ủ nấm phấn trắng.`;
  } else if (airHumidity >= 65 && airTemp >= 22 && airTemp <= 29) {
    powderyMildewScore = 48;
    powderyMildewReason = `Nhiệt ẩm vừa phải, có khả năng hình thành bào tử nếu tán lá quá rậm rạp.`;
  }

  threats.push({
    id: 'threat-powdery-mildew',
    name: 'Bệnh Phấn Trắng',
    scientificName: 'Erysiphaceae / Podosphaera',
    category: 'FUNGAL',
    targetHost: 'Cà chua, Dâu tây, Rau xà lách, Dưa lưới',
    riskLevel: getRiskLevelFromScore(powderyMildewScore),
    riskScore: powderyMildewScore,
    favorableConditions: 'Ẩm độ 60 - 80%, Nhiệt độ 20 - 28°C, Thiếu nắng & lưu thông gió kém',
    currentMatchReason: powderyMildewReason,
    symptoms: [
      'Lớp bột trắng như phấn rắc trên mặt trên của phiến lá non.',
      'Lá bị cong queo, mép lá khô cháy và rụng sớm, hoa bị thui chột.'
    ],
    preventiveActions: [
      'Bật đèn LED quang phổ tăng cường quang hợp và nâng cao sức đề kháng tế bào biểu bì.',
      'Tăng khoảng cách giữa các chậu cây để ánh sáng xuyên vào tầng tán dưới.'
    ],
    organicRemedy: 'Phun dung dịch Kali Bicarbonate 0.5% hoặc Dầu Neem nguyên chất (Neem oil) 0.3% kết hợp nước rửa chén sinh học làm chất bám dính.',
    actuatorIntervention: {
      action: 'FAN_ON',
      description: 'Chạy quạt lưu thông không khí 15 phút mỗi 2 giờ để phá vỡ tầng ẩm tù đọng.'
    }
  });

  // 3. Root Rot & Damping-Off (Nấm Thối Rễ & Chết Thắt - Pythium, Fusarium, Rhizoctonia)
  let rootRotScore = 10;
  let rootRotReason = 'Độ ẩm đất cân bằng, rễ cây hô hấp oxy đầy đủ.';
  if (maxSoilMoisture >= 82) {
    rootRotScore = 88;
    rootRotReason = `Độ ẩm đất tại một số khu vực đạt ${maxSoilMoisture}% (vượt ngưỡng ngập úng an toàn), thiếu oxy nghẹt rễ và kích hoạt nấm Pythium.`;
  } else if (maxSoilMoisture >= 74) {
    rootRotScore = 50;
    rootRotReason = `Độ ẩm đất (${maxSoilMoisture}%) ở mức cao, cần tạm ngưng các chu kỳ tưới tiếp theo.`;
  }

  threats.push({
    id: 'threat-root-rot',
    name: 'Nấm Thối Rễ & Đen Cổ Rễ',
    scientificName: 'Pythium ultimum / Fusarium oxysporum',
    category: 'FUNGAL',
    targetHost: 'Tất cả các khu vực (Cà chua, Rau, Dâu tây)',
    riskLevel: getRiskLevelFromScore(rootRotScore),
    riskScore: rootRotScore,
    favorableConditions: 'Độ ẩm đất > 80% liên tục, Giá thể ngập úng thiếu oxy, Nhiệt độ đất 22 - 28°C',
    currentMatchReason: rootRotReason,
    symptoms: [
      'Cây bị héo rũ vào giữa trưa dù đất vẫn ướt đẫm nước.',
      'Rễ cây chuyển sang màu nâu đen, vỏ rễ dễ tuột ra để lại lõi mỏng xơ xác.',
      'Vùng gốc sát mặt đất bị thâm đen và teo tóp lại.'
    ],
    preventiveActions: [
      'Kích hoạt Failsafe bảo vệ chống ngập úng, hủy ngay các lệnh tưới định kỳ.',
      'Chuyển sang chế độ tưới ngắt quãng (Pulse-Soak) để nước phân bổ đều mà không gây ứ đọng cục bộ.',
      'Kiểm tra lỗ thoát nước dưới đáy chậu trồng.'
    ],
    organicRemedy: 'Tưới gốc chế phẩm vi sinh Bacillus amyloliquefaciens kết hợp xạ khuẩn Streptomyces để bảo vệ hệ rễ.',
    actuatorIntervention: {
      action: 'DELAY_WATERING',
      description: 'Tạm khóa van tưới cho đến khi độ ẩm đất hạ xuống dưới mức mục tiêu.'
    }
  });

  // 4. Two-Spotted Spider Mites & Thrips (Nhện Đỏ & Bọ Trĩ - Tetranychidae & Thripidae)
  let miteScore = 15;
  let miteReason = 'Ẩm độ và nhiệt độ không nằm trong vùng bùng phát dịch nhện hại.';
  if (airTemp >= 31 && airHumidity <= 50) {
    miteScore = 86;
    miteReason = `Khí hậu nhà kính đang NÓNG (${airTemp.toFixed(1)}°C) và KHÔ (Ẩm độ ${airHumidity}%, VPD ${vpd} kPa). Vòng đời nhện đỏ rút ngắn xuống chỉ còn 3-4 ngày, nguy cơ bùng phát dịch cực lớn!`;
  } else if (airTemp >= 29 && airHumidity <= 60) {
    miteScore = 52;
    miteReason = `Thời tiết nóng nhẹ và ẩm thấp bắt đầu thu hút bọ trĩ và nhện đỏ chích hút ngọn non.`;
  }

  threats.push({
    id: 'threat-spider-mites',
    name: 'Bọ Trĩ & Nhện Đỏ Hại Lá',
    scientificName: 'Tetranychus urticae / Frankliniella',
    category: 'INSECT',
    targetHost: 'Dâu tây, Cà chua Cherry, Ớt chuông',
    riskLevel: getRiskLevelFromScore(miteScore),
    riskScore: miteScore,
    favorableConditions: 'Nhiệt độ > 30°C, Ẩm độ < 50%, Không khí khô nóng (VPD > 1.5 kPa)',
    currentMatchReason: miteReason,
    symptoms: [
      'Mặt trên lá xuất hiện vô số chấm vàng li ti như rỉ sét.',
      'Mặt dưới lá có màng tơ mỏng mịn và các chấm đỏ nhỏ li ti di chuyển.',
      'Đọt non bị xoăn tít, mép lá cong lên hình lòng chảo.'
    ],
    preventiveActions: [
      'Kích hoạt phun sương vi khí hậu 20-30 giây để tăng ẩm độ và làm mát nhà kính.',
      'Phun tia nước áp lực vừa phải dưới mặt lá để cuốn trôi mạng tơ và trứng nhện.'
    ],
    organicRemedy: 'Phun dung dịch sinh học từ Tỏi - Ớt - Gừng lên men hoặc dầu khoáng sinh học SK Enspray 99 EC nồng độ 0.5% vào lúc sáng sớm.',
    actuatorIntervention: {
      action: 'MIST_PULSE',
      description: 'Phun sương xung ngắn để đưa độ ẩm lên 65-70% và giảm nhiệt độ xuống dưới 29°C.'
    }
  });

  // 5. Anthracnose & Bacterial Spot (Bệnh Thán Thư & Đốm Lá Vi Khuẩn - Colletotrichum / Xanthomonas)
  let anthracnoseScore = 20;
  let anthracnoseReason = 'Các chỉ số vi khuẩn và nấm thán thư ở ngưỡng bình thường.';
  if (airTemp >= 27 && airHumidity >= 78) {
    anthracnoseScore = 74;
    anthracnoseReason = `Nhiệt độ cao (${airTemp.toFixed(1)}°C) kết hợp ẩm độ cao (${airHumidity}%) là điều kiện lý tưởng cho nấm thán thư và vi khuẩn đốm lá lây lan qua giọt bắn.`;
  } else if (airTemp >= 25 && airHumidity >= 72) {
    anthracnoseScore = 45;
    anthracnoseReason = `Thời tiết ấm ẩm, cần tránh tưới nước lên trực tiếp tán lá non.`;
  }

  threats.push({
    id: 'threat-anthracnose',
    name: 'Bệnh Thán Thư & Đốm Lá Vi Khuẩn',
    scientificName: 'Colletotrichum spp. / Xanthomonas',
    category: 'BACTERIAL',
    targetHost: 'Cà chua, Dâu tây, Dưa lưới',
    riskLevel: getRiskLevelFromScore(anthracnoseScore),
    riskScore: anthracnoseScore,
    favorableConditions: 'Ẩm độ > 78%, Nhiệt độ 26 - 32°C, Nước đọng giọt trên lá và quả',
    currentMatchReason: anthracnoseReason,
    symptoms: [
      'Vết bệnh hình tròn đồng tâm lõm sâu màu nâu đen trên quả non hoặc quả chín.',
      'Các đốm màu xám viền vàng xuất hiện rải rác trên phiến lá, lá thủng lỗ chỗ.'
    ],
    preventiveActions: [
      'Chỉ áp dụng tưới nhỏ giọt tận gốc, không sử dụng vòi xối lên thân và quả.',
      'Cách ly và thu gom tiêu hủy ngay các lá hoặc quả có triệu chứng chấm đen.'
    ],
    organicRemedy: 'Phun chế phẩm sinh học vi khuẩn đối kháng Bacillus subtilis hoặc dung dịch Nano Đồng hữu cơ phòng chống thán thư.',
    actuatorIntervention: {
      action: 'FAN_ON',
      description: 'Kích hoạt quạt thông gió đẩy bớt luồng khí ẩm nóng ra khỏi nhà kính.'
    }
  });

  // 6. Whiteflies & Aphids (Ruồi Trắng & Rệp Muội - Bemisia tabaci / Aphis gossypii)
  let whiteflyScore = 22;
  let whiteflyReason = 'Mật độ côn trùng chích hút thấp.';
  if (airTemp >= 25 && airTemp <= 32 && airHumidity >= 55 && airHumidity <= 75) {
    whiteflyScore = 58;
    whiteflyReason = `Nhiệt độ ${airTemp.toFixed(1)}°C ấm áp phù hợp với chu kỳ phát triển của ruồi trắng và rệp muội.`;
  }

  threats.push({
    id: 'threat-whitefly',
    name: 'Ruồi Trắng & Rệp Muội Truyền Virus',
    scientificName: 'Bemisia tabaci / Aphididae',
    category: 'INSECT',
    targetHost: 'Rau cải, Cà chua, Dưa lưới',
    riskLevel: getRiskLevelFromScore(whiteflyScore),
    riskScore: whiteflyScore,
    favorableConditions: 'Nhiệt độ 24 - 32°C, Không gian kín, Lá non nhiều đạm',
    currentMatchReason: whiteflyReason,
    symptoms: [
      'Khi rung nhẹ cây thấy các bướm trắng nhỏ li ti bay rộ lên.',
      'Chất dịch ngọt do rệp tiết ra tạo môi trường cho nấm bồ hóng đen bám kín mặt lá làm giảm quang hợp.'
    ],
    preventiveActions: [
      'Treo bẫy dính màu vàng phản quang cách ngọn cây 10-15cm.',
      'Kiểm soát lưới chắn côn trùng 50 mesh tại các cửa lấy gió nhà kính.'
    ],
    organicRemedy: 'Phun chế phẩm nấm ký sinh côn trùng Beauveria bassiana (Nấm trắng) kết hợp Metarhizium anisopliae (Nấm xanh) tiêu diệt sâu rệp tự nhiên.',
    actuatorIntervention: {
      action: 'FAN_ON',
      description: 'Duy trì lưu thông không khí ngăn côn trùng bay tụ tập.'
    }
  });

  // Calculate Overall Risk Level & Score
  const maxThreatScore = Math.max(...threats.map(t => t.riskScore));
  const overallRiskLevel = getRiskLevelFromScore(maxThreatScore);

  let summary = '';
  if (maxThreatScore >= 75) {
    summary = `CẢNH BÁO NGUY CƠ CAO (${maxThreatScore}%): Môi trường vi khí hậu hiện tại (Nhiệt độ: ${airTemp.toFixed(1)}°C, Ẩm độ: ${airHumidity}%, VPD: ${vpd} kPa) đang tạo điều kiện cực kỳ thuận lợi cho một số loại nấm/sâu bệnh bùng phát. Cần áp dụng ngay các biện pháp phòng ngừa bên dưới!`;
  } else if (maxThreatScore >= 50) {
    summary = `CẢNH BÁO SỚM (${maxThreatScore}%): Phát hiện điều kiện nhạy cảm có thể hình thành mầm bệnh. Đề xuất can thiệp điều hòa vi khí hậu (thông gió/phun sương) trước khi bùng phát.`;
  } else {
    summary = `AN TOÀN (${maxThreatScore}%): Các chỉ số môi trường nhà kính đang được kiểm soát rất tốt. Nguy cơ sâu bệnh ở mức thấp.`;
  }

  return {
    overallRiskLevel,
    overallRiskScore: maxThreatScore,
    vpdKpa: vpd,
    dewPoint,
    condensationRisk,
    summary,
    threats: threats.sort((a, b) => b.riskScore - a.riskScore),
    automatedMitigationStatus: maxThreatScore >= 70 ? 'Cần kích hoạt điều hòa vi khí hậu' : 'Hệ sinh thái ổn định',
    timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
  };
}

function getRiskLevelFromScore(score: number): PestRiskLevel {
  if (score >= 80) return 'CRITICAL';
  if (score >= 65) return 'HIGH';
  if (score >= 45) return 'MODERATE';
  return 'LOW';
}
