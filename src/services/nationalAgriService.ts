import { NationalCropLookupResult, NationalPlantAuditResult, PlantProfile, SensorData, Zone } from '../types';

export async function lookupNationalCropProfile(
  cropQuery: string,
  varietyHint?: string,
  stageHint?: string,
  cultivationMethod?: string,
  region?: string
): Promise<NationalCropLookupResult> {
  const response = await fetch('/api/ai/national-crop-lookup', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      cropQuery,
      varietyHint,
      stageHint,
      cultivationMethod,
      region
    })
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    if (errData.fallbackData) {
      return errData.fallbackData;
    }
    throw new Error(errData.error || 'Không thể tra cứu dữ liệu nông nghiệp quốc gia');
  }

  const result = await response.json();
  return result.data || result.fallbackData;
}

export async function auditNationalPlantStatus(
  plantProfile: PlantProfile,
  sensorData: SensorData,
  zoneData?: Zone,
  vpdKpa?: number
): Promise<NationalPlantAuditResult> {
  const response = await fetch('/api/ai/national-plant-audit', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      plantProfile,
      sensorData,
      zoneData,
      vpdKpa
    })
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    if (errData.fallbackData) {
      return errData.fallbackData;
    }
    throw new Error(errData.error || 'Không thể đánh giá tình trạng cây trồng');
  }

  const result = await response.json();
  return result.data || result.fallbackData;
}
