import { PlantProfile, Zone, SensorData, CustomRule } from '../types';

export interface DecisionResult {
  shouldWater: boolean;
  recommendedVolumeMl: number;
  reason: string;
  isFailsafe: boolean;
  statusType: 'success' | 'warning' | 'danger' | 'info';
  factors: {
    deficitFactor: number;
    tempFactor: number;
    humidityFactor: number;
    stageFactor: number;
    potMultiplier: number;
  };
}

export function calculateRecommendedWaterMl(
  zone: Zone,
  profile: PlantProfile,
  sensorData: SensorData
): DecisionResult {
  const currentMoisture = zone.soilMoisture;
  const targetMoisture = profile.targetSoilMoisture;
  const minMoisture = profile.minSoilMoisture;
  const maxMoisture = profile.maxSoilMoisture;

  // 1. SAFETY CHECK: Sensor Fault
  if (sensorData.sensorFault) {
    return {
      shouldWater: false,
      recommendedVolumeMl: 0,
      reason: 'CẢNH BÁO AN TOÀN: Cảm biến độ ẩm đất gặp sự cố. Đã khóa bơm khẩn cấp để bảo vệ rễ cây.',
      isFailsafe: true,
      statusType: 'danger',
      factors: { deficitFactor: 0, tempFactor: 1, humidityFactor: 1, stageFactor: 1, potMultiplier: 1 }
    };
  }

  // 2. SAFETY CHECK: Water Tank Level < 15%
  if (sensorData.waterTankLevel < 15) {
    return {
      shouldWater: false,
      recommendedVolumeMl: 0,
      reason: `CẢNH BÁO MỰC NƯỚC: Bồn chứa chỉ còn ${sensorData.waterTankLevel}%. Khóa bơm tự động để chống cháy động cơ. Vui lòng bổ sung nước vào bồn.`,
      isFailsafe: true,
      statusType: 'danger',
      factors: { deficitFactor: 0, tempFactor: 1, humidityFactor: 1, stageFactor: 1, potMultiplier: 1 }
    };
  }

  // 3. SAFETY CHECK: Over-moist soil (Risk of root rot)
  if (currentMoisture >= maxMoisture) {
    return {
      shouldWater: false,
      recommendedVolumeMl: 0,
      reason: `CẢNH BÁO ÚNG NƯỚC: Độ ẩm đất hiện tại (${currentMoisture}%) đã vượt mức an toàn (${maxMoisture}%). Nguy cơ úng rễ, đã khóa tưới.`,
      isFailsafe: true,
      statusType: 'warning',
      factors: { deficitFactor: 0, tempFactor: 1, humidityFactor: 1, stageFactor: 1, potMultiplier: 1 }
    };
  }

  // 4. CHECK: Moisture already at or above target
  if (currentMoisture >= targetMoisture) {
    return {
      shouldWater: false,
      recommendedVolumeMl: 0,
      reason: `Đất đã đủ ẩm (${currentMoisture}% >= mức tối ưu ${targetMoisture}%). Cây đang trong điều kiện sinh trưởng tốt nhất, không cần tưới thêm.`,
      isFailsafe: false,
      statusType: 'info',
      factors: { deficitFactor: 0, tempFactor: 1, humidityFactor: 1, stageFactor: 1, potMultiplier: 1 }
    };
  }

  // 5. REST PERIOD CHECK: Minimum rest between waterings
  const lastWateredDate = new Date(zone.lastWateredTime);
  const minutesSinceLastWater = Math.max(0, Math.floor((Date.now() - lastWateredDate.getTime()) / (60 * 1000)));
  
  // If moisture is not critically low (above min), respect minRestMinutes
  if (currentMoisture >= minMoisture && minutesSinceLastWater < profile.minRestMinutes) {
    const remainingRest = profile.minRestMinutes - minutesSinceLastWater;
    return {
      shouldWater: false,
      recommendedVolumeMl: 0,
      reason: `Đang trong thời gian nghỉ giữa các lần tưới (đã qua ${minutesSinceLastWater}m, cần nghỉ ${profile.minRestMinutes}m). Còn ${remainingRest} phút trước đợt tưới tiếp theo.`,
      isFailsafe: false,
      statusType: 'info',
      factors: { deficitFactor: 0, tempFactor: 1, humidityFactor: 1, stageFactor: 1, potMultiplier: 1 }
    };
  }

  // 6. CALCULATION FORMULA:
  // moistureDeficit = targetSoilMoisture - currentSoilMoisture
  const moistureDeficit = targetMoisture - currentMoisture; // e.g. 65 - 45 = 20
  const maxPossibleDeficit = targetMoisture - Math.min(20, minMoisture);
  const deficitFactor = Math.min(1.5, Math.max(0.2, moistureDeficit / (maxPossibleDeficit || 20)));

  // Air temperature factor
  let tempFactor = 1.0;
  if (sensorData.airTemp > profile.idealTempMax) {
    // Increase 2% per degree above ideal max
    tempFactor = 1.0 + (sensorData.airTemp - profile.idealTempMax) * 0.03;
  } else if (sensorData.airTemp < profile.idealTempMin) {
    // Reduce 2% per degree below ideal min (evaporation is slower)
    tempFactor = Math.max(0.7, 1.0 - (profile.idealTempMin - sensorData.airTemp) * 0.02);
  }

  // Air humidity factor
  let humidityFactor = 1.0;
  if (sensorData.airHumidity > profile.idealHumidityMax) {
    // High humidity: evaporation is very slow, reduce water by up to 25%
    humidityFactor = Math.max(0.75, 1.0 - (sensorData.airHumidity - profile.idealHumidityMax) * 0.015);
  } else if (sensorData.airHumidity < profile.idealHumidityMin) {
    // Dry air: transpiration is high, increase water slightly
    humidityFactor = Math.min(1.3, 1.0 + (profile.idealHumidityMin - sensorData.airHumidity) * 0.01);
  }

  // Growth stage factor
  let stageFactor = 1.0;
  switch (profile.stage) {
    case 'seedling': stageFactor = 0.6; break;
    case 'vegetative': stageFactor = 1.0; break;
    case 'flowering': stageFactor = 1.15; break;
    case 'fruiting': stageFactor = 1.25; break;
    case 'harvesting': stageFactor = 0.8; break;
  }

  // Base calculation
  const rawVolumePerPot = profile.baseWaterMl * deficitFactor * tempFactor * humidityFactor * stageFactor;
  
  // Total zone volume (standardized per batch for demo, min 100ml, max 1000ml)
  const totalRecommendedMl = Math.round(Math.min(1200, Math.max(80, rawVolumePerPot)));

  let reasonMsg = `Cần tưới: Độ ẩm đất (${currentMoisture}%) thấp hơn mục tiêu (${targetMoisture}%). `;
  if (tempFactor > 1.05) reasonMsg += `Nhiệt độ phòng (${sensorData.airTemp}°C) cao -> Tăng lượng nước ${(tempFactor * 100 - 100).toFixed(0)}%. `;
  if (humidityFactor < 0.95) reasonMsg += `Độ ẩm không khí (${sensorData.airHumidity}%) cao -> Giảm lượng nước ${(100 - humidityFactor * 100).toFixed(0)}%. `;
  reasonMsg += `Đề xuất: ${totalRecommendedMl} ml (giai đoạn ${profile.stage}).`;

  return {
    shouldWater: true,
    recommendedVolumeMl: totalRecommendedMl,
    reason: reasonMsg,
    isFailsafe: false,
    statusType: 'success',
    factors: {
      deficitFactor: Number(deficitFactor.toFixed(2)),
      tempFactor: Number(tempFactor.toFixed(2)),
      humidityFactor: Number(humidityFactor.toFixed(2)),
      stageFactor: Number(stageFactor.toFixed(2)),
      potMultiplier: 1
    }
  };
}

export function evaluateCustomRules(
  rules: CustomRule[],
  sensorData: SensorData,
  zoneMoisture: number
): CustomRule | null {
  const activeRules = rules.filter(r => r.enabled).sort((a, b) => a.priority - b.priority);

  for (const rule of activeRules) {
    const conditionMatches = rule.conditions.map(cond => {
      let actualVal = 0;
      switch (cond.sensor) {
        case 'soilMoisture': actualVal = zoneMoisture; break;
        case 'airTemp': actualVal = sensorData.airTemp; break;
        case 'airHumidity': actualVal = sensorData.airHumidity; break;
        case 'waterTank': actualVal = sensorData.waterTankLevel; break;
        case 'lightLux': actualVal = sensorData.lightLux; break;
        case 'soilTemp': actualVal = sensorData.soilTemp; break;
        case 'co2': actualVal = sensorData.co2Ppm; break;
      }

      switch (cond.operator) {
        case '<': return actualVal < cond.value;
        case '<=': return actualVal <= cond.value;
        case '>': return actualVal > cond.value;
        case '>=': return actualVal >= cond.value;
        case '==': return Math.abs(actualVal - cond.value) < 0.1;
      }
      return false;
    });

    const isTriggered = rule.logic === 'AND'
      ? conditionMatches.every(Boolean)
      : conditionMatches.some(Boolean);

    if (isTriggered) {
      return rule;
    }
  }

  return null;
}
