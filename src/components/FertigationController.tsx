import React, { useState } from 'react';
import { 
  Zone, 
  PlantProfile, 
  SensorData, 
  FertigationRecipe, 
  FertigationMixMode,
  ActuatorDevice
} from '../types';
import { 
  Droplets, 
  FlaskConical, 
  Gauge, 
  AlertTriangle, 
  CheckCircle2, 
  Play, 
  Square, 
  ShieldCheck, 
  Activity, 
  Sparkles, 
  RotateCcw,
  Sliders
} from 'lucide-react';

interface FertigationControllerProps {
  zones: Zone[];
  plantProfiles: PlantProfile[];
  sensorData: SensorData;
  recipes: FertigationRecipe[];
  actuators: ActuatorDevice[];
  onExecuteFertigation: (zoneId: string, mode: FertigationMixMode, totalLiters: number) => void;
  isWateringActive: boolean;
}

export const FertigationController: React.FC<FertigationControllerProps> = ({
  zones,
  plantProfiles,
  sensorData,
  recipes,
  actuators,
  onExecuteFertigation,
  isWateringActive
}) => {
  const [selectedZoneId, setSelectedZoneId] = useState<string>(zones[0]?.id || 'zone-a');
  const [selectedMode, setSelectedMode] = useState<FertigationMixMode>('BALANCED_AB');
  const [inputUnit, setInputUnit] = useState<'ML_PER_PLANT' | 'LITERS_PER_ZONE'>('ML_PER_PLANT');
  const [waterAmountValue, setWaterAmountValue] = useState<number>(300); // 300 ml/plant or 12 Liters
  const [enablePostFlush, setEnablePostFlush] = useState<boolean>(true);

  const selectedZone = zones.find(z => z.id === selectedZoneId) || zones[0];
  const selectedProfile = plantProfiles.find(p => p.id === selectedZone?.plantProfileId);
  const potCount = selectedZone?.potCount || 30;

  // Calculate total volume
  const totalVolumeLiters = inputUnit === 'ML_PER_PLANT'
    ? Number(((waterAmountValue * potCount) / 1000).toFixed(2))
    : waterAmountValue;

  const volumePerPlantMl = inputUnit === 'ML_PER_PLANT'
    ? waterAmountValue
    : Math.round((waterAmountValue * 1000) / potCount);

  // Active Flow Check & Safety
  const flowLpm = sensorData.waterFlowRate * 0.06;
  const isZeroFlowAlarm = isWateringActive && flowLpm < 0.1;
  const isHighFlowAlarm = flowLpm > 8.0;

  const currentRecipe = recipes.find(r => 
    selectedMode === 'BALANCED_AB' ? r.id === 'recipe-balanced' :
    selectedMode === 'NUTRIENT_A' ? r.id === 'recipe-growth' :
    selectedMode === 'NUTRIENT_B' ? r.id === 'recipe-flower' :
    selectedMode === 'FLUSH_LINE' ? r.id === 'recipe-flush' : undefined
  ) || recipes[0];

  const handleStart = () => {
    onExecuteFertigation(selectedZoneId, selectedMode, totalVolumeLiters);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <FlaskConical className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-white tracking-tight">
              Fertigation & Điều Khiển Lưu Lượng Nước Chính Xác
            </h3>
          </div>
          <p className="text-xs text-slate-400">
            Tưới theo thể tích thực tế (ml/cây, Lít/zone). Định lượng phân châm A/B, xả ống và giám sát cảm biến lưu lượng.
          </p>
        </div>

        {/* Live Flow Meter Badge */}
        <div className="flex items-center gap-3">
          <div className={`px-4 py-2 rounded-xl border flex items-center gap-2.5 text-xs font-mono ${
            isZeroFlowAlarm 
              ? 'bg-rose-950/40 border-rose-600/60 text-rose-400 animate-pulse'
              : isWateringActive
              ? 'bg-emerald-950/40 border-emerald-600/60 text-emerald-400'
              : 'bg-slate-800 border-slate-700 text-slate-300'
          }`}>
            <Activity className="w-4 h-4" />
            <div>
              <div className="text-[10px] text-slate-400 uppercase font-sans">Lưu lượng thực tế</div>
              <div className="font-bold text-sm">
                {flowLpm.toFixed(1)} <span className="text-[11px] font-normal">L/phút</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Safety Warning (Zero flow detection) */}
      {isZeroFlowAlarm && (
        <div className="p-4 rounded-xl bg-rose-950/40 border border-rose-600/60 text-rose-300 text-xs flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="font-bold text-rose-200">CẢNH BÁO AN TOÀN: Bơm đang chạy nhưng Lưu lượng = 0 L/m!</div>
            <p className="text-slate-300">
              Hệ thống phát hiện áp lực không có dòng chảy. Có thể van điện từ chưa mở, bồn cạn nước hoặc tắc nghẽn màng lọc. Hệ thống sẽ tự động ngắt sau 10 giây để chống cháy động cơ.
            </p>
          </div>
        </div>
      )}

      {/* Main Grid: Control inputs & Recipe details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Target Zone & Volume configuration (7 Cols) */}
        <div className="lg:col-span-7 space-y-5">
          {/* Zone Selector */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-300">1. Chọn Phân Khu Trồng Trọt (Target Zone)</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {zones.map((zone) => (
                <button
                  key={zone.id}
                  onClick={() => setSelectedZoneId(zone.id)}
                  className={`p-3 rounded-xl border text-left text-xs transition-all ${
                    zone.id === selectedZoneId
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500 font-semibold shadow-lg shadow-emerald-500/10'
                      : 'bg-slate-950/60 text-slate-400 border-slate-800 hover:border-slate-700 hover:text-slate-200'
                  }`}
                >
                  <div className="font-bold">{zone.name}</div>
                  <div className="text-[10px] text-slate-400">{zone.potCount} bầu cây</div>
                </button>
              ))}
            </div>
          </div>

          {/* Dosing Recipe Mode */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-300">2. Chọn Chế Độ Phân Bón Dinh Dưỡng</label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
              <button
                onClick={() => setSelectedMode('BALANCED_AB')}
                className={`p-3 rounded-xl border text-left transition-all ${
                  selectedMode === 'BALANCED_AB'
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500 font-semibold'
                    : 'bg-slate-950/60 text-slate-400 border-slate-800 hover:bg-slate-800'
                }`}
              >
                <div className="font-bold text-slate-100 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-400" /> Dinh Dưỡng A+B (1:1)
                </div>
                <div className="text-[11px] text-slate-400 mt-1">EC 2.2 mS/cm • pH 6.0</div>
              </button>

              <button
                onClick={() => setSelectedMode('WATER_ONLY')}
                className={`p-3 rounded-xl border text-left transition-all ${
                  selectedMode === 'WATER_ONLY'
                    ? 'bg-blue-500/20 text-blue-300 border-blue-500 font-semibold'
                    : 'bg-slate-950/60 text-slate-400 border-slate-800 hover:bg-slate-800'
                }`}
              >
                <div className="font-bold text-slate-100 flex items-center gap-1.5">
                  <Droplets className="w-3.5 h-3.5 text-blue-400" /> Nước Sạch 100%
                </div>
                <div className="text-[11px] text-slate-400 mt-1">Tưới ẩm & xả muối</div>
              </button>

              <button
                onClick={() => setSelectedMode('FLUSH_LINE')}
                className={`p-3 rounded-xl border text-left transition-all ${
                  selectedMode === 'FLUSH_LINE'
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500 font-semibold'
                    : 'bg-slate-950/60 text-slate-400 border-slate-800 hover:bg-slate-800'
                }`}
              >
                <div className="font-bold text-slate-100 flex items-center gap-1.5">
                  <RotateCcw className="w-3.5 h-3.5 text-amber-400" /> Xả Rửa Đường Ống
                </div>
                <div className="text-[11px] text-slate-400 mt-1">Chống nghẽn đầu nhỏ giọt</div>
              </button>
            </div>
          </div>

          {/* Precision Volume Input */}
          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-300">
                3. Đặt Thể Tích Cần Tưới (Precision Volume)
              </label>

              {/* Unit Toggle */}
              <div className="flex rounded-lg bg-slate-800 p-0.5 text-xs">
                <button
                  onClick={() => {
                    setInputUnit('ML_PER_PLANT');
                    setWaterAmountValue(300);
                  }}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                    inputUnit === 'ML_PER_PLANT'
                      ? 'bg-emerald-600 text-white shadow'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  ml / cây
                </button>
                <button
                  onClick={() => {
                    setInputUnit('LITERS_PER_ZONE');
                    setWaterAmountValue(12);
                  }}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                    inputUnit === 'LITERS_PER_ZONE'
                      ? 'bg-emerald-600 text-white shadow'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Lít / zone
                </button>
              </div>
            </div>

            {/* Slider & Number Input */}
            <div className="space-y-3">
              <div className="flex items-center gap-4">
                <input
                  type="range"
                  min={inputUnit === 'ML_PER_PLANT' ? 100 : 2}
                  max={inputUnit === 'ML_PER_PLANT' ? 800 : 40}
                  step={inputUnit === 'ML_PER_PLANT' ? 25 : 1}
                  value={waterAmountValue}
                  onChange={(e) => setWaterAmountValue(Number(e.target.value))}
                  className="flex-1 accent-emerald-500 cursor-pointer h-2 bg-slate-800 rounded-lg"
                />
                <div className="w-28 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono text-sm font-bold">
                  <span>{waterAmountValue}</span>
                  <span className="text-xs text-slate-400 font-sans font-normal">
                    {inputUnit === 'ML_PER_PLANT' ? 'ml' : 'L'}
                  </span>
                </div>
              </div>

              {/* Volume summary */}
              <div className="grid grid-cols-2 gap-3 text-xs pt-2 border-t border-slate-800 text-slate-300">
                <div>
                  Tổng thể tích cả khu: <strong className="text-emerald-400 font-mono">{totalVolumeLiters} Lít</strong>
                </div>
                <div>
                  Lượng nước mỗi cây: <strong className="text-emerald-400 font-mono">{volumePerPlantMl} ml/cây</strong>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Recipe chemistry & Live Execution (5 Cols) */}
        <div className="lg:col-span-5 bg-slate-950/80 border border-slate-800 rounded-xl p-5 space-y-5 flex flex-col justify-between">
          <div className="space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <span className="font-bold text-slate-200 flex items-center gap-1.5">
                <Gauge className="w-4 h-4 text-emerald-400" /> Chỉ Số Hóa Sinh Dung Dịch
              </span>
              <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-mono">
                Chuẩn TCVN
              </span>
            </div>

            {/* EC & pH Targets */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 space-y-1">
                <div className="text-slate-400 text-[11px]">Độ Dẫn Điện (EC)</div>
                <div className="text-lg font-bold text-emerald-400">{currentRecipe.targetEc} mS/cm</div>
                <div className="text-[10px] text-slate-400">Tối ưu cho {selectedProfile?.name}</div>
              </div>

              <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 space-y-1">
                <div className="text-slate-400 text-[11px]">Độ pH Dung Dịch</div>
                <div className="text-lg font-bold text-blue-400">{currentRecipe.targetPh} pH</div>
                <div className="text-[10px] text-slate-400">Khoảng lý tưởng 5.8 - 6.5</div>
              </div>
            </div>

            {/* Dosing ratio bars */}
            <div className="space-y-2">
              <div className="text-[11px] text-slate-400 font-semibold">Tỉ lệ châm phân định lượng:</div>
              <div className="space-y-1.5">
                <div className="flex justify-between text-[11px]">
                  <span>Kênh A (Canxi Nitrat):</span>
                  <span className="font-mono text-emerald-400">{currentRecipe.ratioA}%</span>
                </div>
                <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${currentRecipe.ratioA}%` }}></div>
                </div>

                <div className="flex justify-between text-[11px]">
                  <span>Kênh B (NPK & Vi lượng):</span>
                  <span className="font-mono text-amber-400">{currentRecipe.ratioB}%</span>
                </div>
                <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-amber-500 rounded-full" style={{ width: `${currentRecipe.ratioB}%` }}></div>
                </div>
              </div>
            </div>

            {/* Automatic Post-Flush toggle */}
            <label className="flex items-center gap-2.5 p-3 rounded-lg bg-slate-900 border border-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={enablePostFlush}
                onChange={(e) => setEnablePostFlush(e.target.checked)}
                className="w-4 h-4 accent-emerald-500 rounded"
              />
              <span className="text-slate-300">
                Tự động kích hoạt xả nước sạch 30s sau khi tưới phân (Chống đóng cặn)
              </span>
            </label>
          </div>

          {/* Action Trigger */}
          <div className="pt-4 border-t border-slate-800 space-y-2">
            <button
              onClick={handleStart}
              className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/30 transition-all"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>BẮT ĐẦU CHU TRÌNH TƯỚI ({totalVolumeLiters} LÍT)</span>
            </button>

            <div className="text-[10px] text-slate-400 text-center flex items-center justify-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              Hệ thống tự động ngắt van khi đồng hồ đếm đủ {totalVolumeLiters} Lít
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
