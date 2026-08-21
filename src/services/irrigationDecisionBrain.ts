import { 
  PlantProfile, 
  Zone, 
  SensorData, 
  IrrigationBrainDecision, 
  DecisionFactorTree, 
  CropBatch, 
  DaySchedule 
} from '../types';

export interface WeatherForecastSignal {
  condition: 'SUNNY' | 'HOT_DRY' | 'CLOUDY_COOL' | 'RAIN_HIGH_HUMIDITY';
  forecastTempMax: number;
  expectedRainfallMm: number;
  humidityForecast: number;
  adjustmentMultiplier: number;
  summary: string;
}

export function evaluateIrrigationDecisionBrain(
  zone: Zone,
  profile: PlantProfile,
  sensorData: SensorData,
  cropBatch?: CropBatch,
  activeSchedule?: DaySchedule,
  scheduledTimeStr?: string,
  weatherSignal?: WeatherForecastSignal
): IrrigationBrainDecision {
  const currentMoisture = zone.soilMoisture;
  const targetMoisture = profile.targetSoilMoisture;
  const minMoisture = profile.minSoilMoisture;
  const maxMoisture = profile.maxSoilMoisture;
  const potCount = zone.potCount || 30;

  const factors: DecisionFactorTree[] = [];
  let failsafeTriggered = false;
  let failsafeReason: string | undefined = undefined;

  // Weather signal default
  const weather: WeatherForecastSignal = weatherSignal || {
    condition: 'SUNNY',
    forecastTempMax: 31,
    expectedRainfallMm: 0,
    humidityForecast: 68,
    adjustmentMultiplier: 1.0,
    summary: 'Trời nắng nhẹ, quang đãng. Không có mưa.'
  };

  // ----------------------------------------------------
  // 1. HARDWARE & SAFETY CRITERIA
  // ----------------------------------------------------
  if (sensorData.sensorFault) {
    failsafeTriggered = true;
    failsafeReason = 'Cảm biến độ ẩm đất báo lỗi (Sensor Fault). Ngắt bơm khẩn cấp.';
    factors.push({
      criterion: 'Trạng Thái Cảm Biến',
      status: 'BLOCK',
      weight: 100,
      details: 'Cảm biến đo đạc không phản hồi hoặc mất tín hiệu kết nối.',
      measuredValue: 'LỖI',
      threshold: 'Bình thường'
    });
  } else {
    factors.push({
      criterion: 'Trạng Thái Cảm Biến',
      status: 'PASS',
      weight: 10,
      details: 'Dữ liệu đo đạc trực tiếp từ đầu dò điện dung ổn định.',
      measuredValue: 'Hoạt động tốt',
      threshold: 'Online'
    });
  }

  // Water tank safety
  if (sensorData.waterTankLevel < 15) {
    failsafeTriggered = true;
    failsafeReason = `Mực nước bồn chứa chỉ còn ${sensorData.waterTankLevel}%. Khóa bơm chống cháy khô.`;
    factors.push({
      criterion: 'Mực Nước Bồn Chứa',
      status: 'BLOCK',
      weight: 100,
      details: `Bồn chứa nước/dinh dưỡng dưới ngưỡng 15%. Cần châm nước.`,
      measuredValue: `${sensorData.waterTankLevel}%`,
      threshold: '>= 15%'
    });
  } else {
    factors.push({
      criterion: 'Mực Nước Bồn Chứa',
      status: 'PASS',
      weight: 10,
      details: 'Bồn chứa đủ dung tích cung cấp cho chu trình tưới.',
      measuredValue: `${sensorData.waterTankLevel}%`,
      threshold: '>= 15%'
    });
  }

  // ----------------------------------------------------
  // 2. SOIL MOISTURE VS ROOT SYSTEM TOLERANCE
  // ----------------------------------------------------
  if (currentMoisture >= maxMoisture) {
    failsafeTriggered = true;
    failsafeReason = `Độ ẩm đất ${currentMoisture}% vượt ngưỡng tối đa (${maxMoisture}%). Nguy cơ úng rễ.`;
    factors.push({
      criterion: 'Ngưỡng An Toàn Chống Úng Rễ',
      status: 'BLOCK',
      weight: 90,
      details: `Độ ẩm đất quá bão hòa, vùng rễ bị ngạt khí nếu tiếp tục cấp ẩm.`,
      measuredValue: `${currentMoisture}%`,
      threshold: `< ${maxMoisture}%`
    });
  } else if (currentMoisture >= targetMoisture) {
    factors.push({
      criterion: 'Độ Ẩm Đất Hiện Tại',
      status: 'RESTRICT',
      weight: 70,
      details: `Đất đã đủ ẩm (${currentMoisture}% >= mục tiêu ${targetMoisture}%). Không cần bổ sung nước.`,
      measuredValue: `${currentMoisture}%`,
      threshold: `< ${targetMoisture}%`
    });
  } else if (currentMoisture < minMoisture) {
    factors.push({
      criterion: 'Độ Ẩm Đất Hiện Tại',
      status: 'BOOST',
      weight: 85,
      details: `Đất bị khô (${currentMoisture}% < tối thiểu ${minMoisture}%). Cần tưới bù khẩn trương.`,
      measuredValue: `${currentMoisture}%`,
      threshold: `Target ${targetMoisture}%`
    });
  } else {
    factors.push({
      criterion: 'Độ Ẩm Đất Hiện Tại',
      status: 'PASS',
      weight: 50,
      details: `Độ ẩm đất thấp hơn mục tiêu (${currentMoisture}% < ${targetMoisture}%). Cần cấp nước nhẹ.`,
      measuredValue: `${currentMoisture}%`,
      threshold: `Target ${targetMoisture}%`
    });
  }

  // ----------------------------------------------------
  // 3. REST PERIOD BETWEEN WATERINGS (Ngăn tưới dồn dập)
  // ----------------------------------------------------
  const lastWateredDate = new Date(zone.lastWateredTime);
  const minutesSinceLastWater = Math.max(0, Math.floor((Date.now() - lastWateredDate.getTime()) / (60 * 1000)));
  const minRest = profile.minRestMinutes || 90;

  if (currentMoisture >= minMoisture && minutesSinceLastWater < minRest) {
    const remaining = minRest - minutesSinceLastWater;
    factors.push({
      criterion: 'Khoảng Nghỉ Giữa Các Lần Tưới (Rest Cycle)',
      status: 'RESTRICT',
      weight: 60,
      details: `Cây mới được tưới cách đây ${minutesSinceLastWater} phút. Cần nghỉ thêm ${remaining} phút để rễ thở và nước thẩm thấu đều.`,
      measuredValue: `${minutesSinceLastWater} phút`,
      threshold: `>= ${minRest} phút`
    });
  } else {
    factors.push({
      criterion: 'Khoảng Nghỉ Giữa Các Lần Tưới',
      status: 'PASS',
      weight: 20,
      details: `Đã đủ thời gian nghỉ (${minutesSinceLastWater} phút > ${minRest} phút).`,
      measuredValue: `${minutesSinceLastWater} phút`,
      threshold: `>= ${minRest} phút`
    });
  }

  // ----------------------------------------------------
  // 4. MICROCLIMATE & TRANSPIRATION FACTORS (Nhiệt, Ẩm, Ánh sáng, VPD)
  // ----------------------------------------------------
  let microclimateMultiplier = 1.0;

  // Temperature factor
  if (sensorData.airTemp > (profile.idealTempMax || 30)) {
    const tempOver = sensorData.airTemp - (profile.idealTempMax || 30);
    const boost = Math.min(0.35, tempOver * 0.04);
    microclimateMultiplier += boost;
    factors.push({
      criterion: 'Nhiệt Độ Không Khí',
      status: 'BOOST',
      weight: 40,
      details: `Nhiệt độ phòng (${sensorData.airTemp}°C) cao hơn chuẩn tối đa (${profile.idealTempMax}°C) -> Tăng ${(boost * 100).toFixed(0)}% lượng nước bù bốc hơi.`,
      measuredValue: `${sensorData.airTemp}°C`,
      threshold: `${profile.idealTempMin || 20}°C - ${profile.idealTempMax || 30}°C`
    });
  } else if (sensorData.airTemp < (profile.idealTempMin || 20)) {
    const drop = Math.min(0.3, ((profile.idealTempMin || 20) - sensorData.airTemp) * 0.03);
    microclimateMultiplier -= drop;
    factors.push({
      criterion: 'Nhiệt Độ Không Khí',
      status: 'RESTRICT',
      weight: 35,
      details: `Nhiệt độ phòng (${sensorData.airTemp}°C) mát/lạnh -> Giảm ${(drop * 100).toFixed(0)}% nước tránh tích ẩm lạnh gốc.`,
      measuredValue: `${sensorData.airTemp}°C`,
      threshold: `${profile.idealTempMin || 20}°C - ${profile.idealTempMax || 30}°C`
    });
  } else {
    factors.push({
      criterion: 'Nhiệt Độ Không Khí',
      status: 'PASS',
      weight: 20,
      details: `Nhiệt độ phòng (${sensorData.airTemp}°C) tối ưu cho cây hấp thụ dinh dưỡng.`,
      measuredValue: `${sensorData.airTemp}°C`,
      threshold: `${profile.idealTempMin || 20}°C - ${profile.idealTempMax || 30}°C`
    });
  }

  // Humidity factor
  if (sensorData.airHumidity > (profile.idealHumidityMax || 75)) {
    const humOver = sensorData.airHumidity - (profile.idealHumidityMax || 75);
    const dropHum = Math.min(0.25, humOver * 0.02);
    microclimateMultiplier -= dropHum;
    factors.push({
      criterion: 'Độ Ẩm Không Khí (RH)',
      status: 'RESTRICT',
      weight: 35,
      details: `Độ ẩm khí quyển (${sensorData.airHumidity}%) cao, tốc độ thoát hơi nước của lá chậm -> Giảm ${(dropHum * 100).toFixed(0)}% nước.`,
      measuredValue: `${sensorData.airHumidity}%`,
      threshold: `${profile.idealHumidityMin || 55}% - ${profile.idealHumidityMax || 75}%`
    });
  } else {
    factors.push({
      criterion: 'Độ Ẩm Không Khí (RH)',
      status: 'PASS',
      weight: 15,
      details: `Độ ẩm khí quyển (${sensorData.airHumidity}%) cân bằng.`,
      measuredValue: `${sensorData.airHumidity}%`,
      threshold: `${profile.idealHumidityMin || 55}% - ${profile.idealHumidityMax || 75}%`
    });
  }

  // Sunlight factor
  if (sensorData.lightLux > 50000) {
    microclimateMultiplier += 0.15;
    factors.push({
      criterion: 'Cường Độ Quang Hợp (Ánh Sáng)',
      status: 'BOOST',
      weight: 25,
      details: `Ánh sáng mạnh (${sensorData.lightLux.toLocaleString()} Lux), cây đang quang hợp tích cực -> Bổ sung +15% lượng nước.`,
      measuredValue: `${sensorData.lightLux.toLocaleString()} Lux`,
      threshold: '30,000 - 55,000 Lux'
    });
  }

  // ----------------------------------------------------
  // 5. CROP BATCH / AGE & STAGE MULTIPLIER
  // ----------------------------------------------------
  const currentStage = cropBatch?.currentStage || profile.stage || 'vegetative';
  const ageDays = cropBatch?.currentAgeDays ?? 35;
  let stageMultiplier = 1.0;

  switch (currentStage) {
    case 'seedling':
      stageMultiplier = 0.55;
      factors.push({
        criterion: 'Giai Đoạn Cây & Tuổi Lô',
        status: 'RESTRICT',
        weight: 45,
        details: `Cây con (${ageDays} ngày tuổi), bộ rễ non mỏng -> Định mức tưới nhỏ giọt chia nhỏ chỉ bằng 55% mức cơ sở.`,
        measuredValue: `Cây con (${ageDays} ngày)`,
        threshold: 'Định mức 55%'
      });
      break;
    case 'vegetative':
      stageMultiplier = 1.0;
      factors.push({
        criterion: 'Giai Đoạn Cây & Tuổi Lô',
        status: 'PASS',
        weight: 30,
        details: `Giai đoạn sinh trưởng phát triển thân lá (${ageDays} ngày tuổi) -> Áp dụng 100% định mức chuẩn.`,
        measuredValue: `Phát triển thân lá (${ageDays} ngày)`,
        threshold: 'Định mức 100%'
      });
      break;
    case 'flowering':
      stageMultiplier = 1.15;
      factors.push({
        criterion: 'Giai Đoạn Cây & Tuổi Lô',
        status: 'BOOST',
        weight: 35,
        details: `Giai đoạn ra hoa đậu trái (${ageDays} ngày tuổi) -> Tăng 15% nước và giữ ẩm ổn định tránh sốc rụng nụ.`,
        measuredValue: `Ra hoa (${ageDays} ngày)`,
        threshold: 'Định mức 115%'
      });
      break;
    case 'fruiting':
      stageMultiplier = 1.30;
      factors.push({
        criterion: 'Giai Đoạn Cây & Tuổi Lô',
        status: 'BOOST',
        weight: 45,
        details: `Giai đoạn nuôi quả căng mọng (${ageDays} ngày tuổi) -> Nhu cầu hấp thụ nước và khoáng tối đa (+30%).`,
        measuredValue: `Nuôi quả (${ageDays} ngày)`,
        threshold: 'Định mức 130%'
      });
      break;
    case 'harvesting':
      stageMultiplier = 0.70;
      factors.push({
        criterion: 'Giai Đoạn Cây & Tuổi Lô',
        status: 'RESTRICT',
        weight: 40,
        details: `Giai đoạn chuẩn bị thu hoạch (${ageDays} ngày tuổi) -> Giảm 30% nước để nâng cao độ ngọt (Brix) và tránh nứt quả.`,
        measuredValue: `Sắp thu hoạch (${ageDays} ngày)`,
        threshold: 'Định mức 70%'
      });
      break;
  }

  // ----------------------------------------------------
  // 6. WEATHER FORECAST INTEGRATION
  // ----------------------------------------------------
  if (weather.condition === 'RAIN_HIGH_HUMIDITY' || weather.expectedRainfallMm > 5) {
    microclimateMultiplier *= 0.8;
    factors.push({
      criterion: 'Dự Báo Khí Tượng Phụ',
      status: 'RESTRICT',
      weight: 30,
      details: `Dự báo sắp có mưa / độ ẩm ngoài trời tăng cao -> Tự động cắt giảm 20% lượng tưới để dự phòng thừa ẩm.`,
      measuredValue: `Mưa ẩm (${weather.expectedRainfallMm}mm)`,
      threshold: 'Điều chỉnh -20%'
    });
  } else if (weather.condition === 'HOT_DRY') {
    microclimateMultiplier *= 1.15;
    factors.push({
      criterion: 'Dự Báo Khí Tượng Phụ',
      status: 'BOOST',
      weight: 25,
      details: `Dự báo thời tiết khô nóng kéo dài -> Tự động bù thêm 15% lượng nước dự trữ.`,
      measuredValue: `Nắng gắt ${weather.forecastTempMax}°C`,
      threshold: 'Điều chỉnh +15%'
    });
  }

  // ----------------------------------------------------
  // 7. FINAL DECISION COMPUTATION & PULSE WATERING
  // ----------------------------------------------------
  const hasBlocker = factors.some(f => f.status === 'BLOCK');
  const hasMoistureDeficit = currentMoisture < targetMoisture;
  const isResting = factors.some(f => f.criterion.includes('Khoảng Nghỉ') && f.status === 'RESTRICT');

  let shouldWater = false;
  let targetVolumeMl = 0;
  let volumePerPlantMl = 0;
  let humanExplanation = '';

  if (failsafeTriggered || hasBlocker) {
    shouldWater = false;
    targetVolumeMl = 0;
    humanExplanation = `HỆ THỐNG ĐÃ TẠM DỪNG TƯỚI (FAILSAFE): ${failsafeReason || 'Phát hiện tiêu chí an toàn bị vi phạm'}.`;
  } else if (currentMoisture >= targetMoisture) {
    shouldWater = false;
    targetVolumeMl = 0;
    const timeRef = scheduledTimeStr ? `Vào lúc ${scheduledTimeStr}, ` : '';
    humanExplanation = `${timeRef}Độ ẩm đất hiện tại đang là ${currentMoisture}%, cao hơn ngưỡng mục tiêu ${targetMoisture}%. Hệ thống đã BỎ QUA lần tưới để tránh ngập úng và tiết kiệm nước.`;
  } else if (isResting && currentMoisture >= minMoisture) {
    shouldWater = false;
    targetVolumeMl = 0;
    humanExplanation = `Độ ẩm đất (${currentMoisture}%) chưa chạm mức tối thiểu (${minMoisture}%) và cây đang trong chu kỳ nghỉ sau lần tưới trước (${minutesSinceLastWater}/${minRest} phút). Hệ thống tạm hoãn tưới để rễ hấp thụ hết nước cũ.`;
  } else if (hasMoistureDeficit) {
    shouldWater = true;
    
    // Deficit calculation
    const deficitRatio = Math.max(0.2, (targetMoisture - currentMoisture) / (targetMoisture - Math.min(25, minMoisture)));
    const basePerPlant = profile.baseWaterMl || 250;
    
    // Per plant calculation
    volumePerPlantMl = Math.round(basePerPlant * deficitRatio * microclimateMultiplier * stageMultiplier);
    volumePerPlantMl = Math.max(50, Math.min(600, volumePerPlantMl));

    // Total zone volume
    targetVolumeMl = volumePerPlantMl * potCount;

    // Craft clear human explanation
    humanExplanation = `HỆ THỐNG ĐÃ KÍCH HOẠT TƯỚI: Độ ẩm đất (${currentMoisture}%) thấp hơn mục tiêu (${targetMoisture}%). ` +
      `Áp dụng hệ số giai đoạn ${currentStage} (${(stageMultiplier * 100).toFixed(0)}%) và vi khí hậu ${(microclimateMultiplier * 100).toFixed(0)}%. ` +
      `Tổng lượng nước: ${targetVolumeMl.toLocaleString()} ml (${(targetVolumeMl / 1000).toFixed(1)} Lít cho ${potCount} gốc, tương đương ${volumePerPlantMl} ml/cây).`;
  }

  // Pulse Plan (Tưới theo xung -> chờ ngấm -> đo lại)
  // Divide into 2-3 pulses to avoid runoff
  const pulseCount = targetVolumeMl > 3000 ? 3 : targetVolumeMl > 1000 ? 2 : 1;
  const pulseVolumeMl = pulseCount > 0 ? Math.round(targetVolumeMl / pulseCount) : 0;

  return {
    timestamp: new Date().toISOString(),
    zoneId: zone.id,
    zoneName: zone.name,
    plantName: profile.name,
    cropAgeDays: ageDays,
    stage: currentStage,
    shouldWater,
    actionType: failsafeTriggered ? 'FAILSAFE_HALT' : shouldWater ? 'WATER' : 'SKIP_DELAY',
    mode: 'AUTO',
    targetVolumeMl,
    volumePerPlantMl,
    pulsePlan: {
      enabled: pulseCount > 1,
      pulsesCount: pulseCount,
      pulseVolumeMl,
      soakTimeMinutes: 5
    },
    humanExplanation,
    decisionFactors: factors,
    weatherInfluence: {
      forecastSummary: weather.summary,
      temperatureAdjustment: Number((microclimateMultiplier - 1).toFixed(2)),
      humidityAdjustment: Number((weather.adjustmentMultiplier - 1).toFixed(2))
    },
    failsafeTriggered,
    failsafeReason
  };
}
