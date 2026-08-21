import React from 'react';
import { FarmEfficiencyAnalytics, Zone } from '../types';
import { 
  LineChart, 
  Droplets, 
  Zap, 
  Coins, 
  TrendingUp, 
  Sparkles, 
  CheckCircle2, 
  ShieldCheck, 
  Clock, 
  Activity,
  Layers
} from 'lucide-react';

interface FarmEfficiencyViewProps {
  efficiency: FarmEfficiencyAnalytics;
  zones: Zone[];
}

export const FarmEfficiencyView: React.FC<FarmEfficiencyViewProps> = ({
  efficiency,
  zones
}) => {
  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <TrendingUp className="w-5 h-5" />
              </div>
              <h2 className="text-xl font-bold text-white tracking-tight">
                Phân Tích Hiệu Quả Kinh Tế & Năng Lượng Sản Xuất
              </h2>
            </div>
            <p className="text-xs text-slate-400">
              Định lượng chính xác lượng nước tiêu thụ/cây, Lít nước/kg nông sản, điện năng tiêu thụ, chi phí phân bón và dự báo năng suất vụ mùa.
            </p>
          </div>

          <div className="px-4 py-2.5 rounded-xl bg-emerald-950/40 border border-emerald-600/50 text-emerald-400 text-xs font-semibold flex items-center gap-2">
            <Sparkles className="w-4 h-4" />
            <span>Tiết kiệm 65% nước so với canh tác truyền thống</span>
          </div>
        </div>
      </div>

      {/* Top 4 Core Economic Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: Water Efficiency */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Tiêu Thụ Nước Hôm Nay</span>
            <Droplets className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-2xl font-bold text-white font-mono">
            {efficiency.dailyWaterUsedLiters} <span className="text-sm font-normal text-slate-400">Lít</span>
          </div>
          <div className="text-[11px] text-emerald-400 flex items-center gap-1">
            <span>Định mức: {efficiency.waterPerPlantMlDaily} ml / cây / ngày</span>
          </div>
        </div>

        {/* Metric 2: Water per kg yield */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Suất Nước / Kg Sản Phẩm</span>
            <Activity className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-emerald-400 font-mono">
            {efficiency.waterPerKgYieldEstimated} <span className="text-sm font-normal text-slate-400">L / kg</span>
          </div>
          <div className="text-[11px] text-slate-400">
            Dự báo thu hoạch: <strong className="text-white">{efficiency.yieldForecastKg} kg</strong>
          </div>
        </div>

        {/* Metric 3: Electricity Kwh */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Điện Năng Tiêu Thụ</span>
            <Zap className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold text-amber-400 font-mono">
            {efficiency.electricityConsumptionKwh} <span className="text-sm font-normal text-slate-400">kWh</span>
          </div>
          <div className="text-[11px] text-slate-400">
            Tiền điện: <strong className="text-slate-200">{efficiency.estimatedElectricityCostVnd.toLocaleString()} đ</strong>
          </div>
        </div>

        {/* Metric 4: Total Cost Today */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Tổng Chi Phí Vận Hành / Ngày</span>
            <Coins className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-2xl font-bold text-purple-300 font-mono">
            {efficiency.totalOperatingCostTodayVnd.toLocaleString()} <span className="text-sm font-normal text-slate-400">VNĐ</span>
          </div>
          <div className="text-[11px] text-slate-400">
            Phân bón A+B: <strong className="text-slate-200">{efficiency.nutrientCostVnd.toLocaleString()} đ</strong>
          </div>
        </div>
      </div>

      {/* Deep Dive Breakdown Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Fertilizer and Power Costs Breakdown (6 Cols) */}
        <div className="lg:col-span-6 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h3 className="font-bold text-white text-base flex items-center gap-2">
              <Coins className="w-5 h-5 text-emerald-400" /> Cơ Cấu Chi Phí Nông Trại
            </h3>
            <span className="text-xs text-slate-400">Hôm nay</span>
          </div>

          <div className="space-y-4 text-xs">
            {/* Cost item 1: Nutrients */}
            <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2">
              <div className="flex justify-between font-semibold">
                <span className="text-slate-200">Dung dịch Dinh dưỡng A & B (Hòa tan)</span>
                <span className="font-mono text-emerald-400">{efficiency.nutrientCostVnd.toLocaleString()} VNĐ</span>
              </div>
              <div className="flex justify-between text-slate-400 text-[11px]">
                <span>Tiêu thụ: {efficiency.nutrientAConsumedMl}ml A + {efficiency.nutrientBConsumedMl}ml B</span>
                <span>Chiếm 75% chi phí</span>
              </div>
              <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full" style={{ width: '75%' }}></div>
              </div>
            </div>

            {/* Cost item 2: Electricity */}
            <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2">
              <div className="flex justify-between font-semibold">
                <span className="text-slate-200">Điện năng (Bơm áp lực + Quạt thông gió)</span>
                <span className="font-mono text-amber-400">{efficiency.estimatedElectricityCostVnd.toLocaleString()} VNĐ</span>
              </div>
              <div className="flex justify-between text-slate-400 text-[11px]">
                <span>Thời gian bơm chạy: {efficiency.pumpTotalRuntimeMinutes} phút/ngày</span>
                <span>Chiếm 25% chi phí</span>
              </div>
              <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-amber-500 rounded-full" style={{ width: '25%' }}></div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Microclimate Optimal Compliance (6 Cols) */}
        <div className="lg:col-span-6 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h3 className="font-bold text-white text-base flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-blue-400" /> Tỷ Lệ Đạt Chuẩn Vi Khí Hậu & Năng Suất
            </h3>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/20 font-mono">
              {efficiency.microclimateComplianceRate}% Tối Ưu
            </span>
          </div>

          <div className="space-y-4 text-xs">
            <p className="text-slate-300 leading-relaxed bg-slate-950/60 p-4 rounded-xl border border-slate-800">
              Nhờ bộ điều khiển tự động vi khí hậu (quạt đối lưu, phun sương hạ nhiệt, đóng mở van thông minh), <strong>{efficiency.microclimateComplianceRate}%</strong> thời gian trong ngày môi trường phòng trồng duy trì trong vùng VPD (0.8 - 1.2 kPa) lý tưởng.
            </p>

            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800">
                <div className="text-[11px] text-slate-400">Năng suất bình quân</div>
                <div className="text-xl font-bold text-emerald-400 font-mono">1.8 kg / m²</div>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800">
                <div className="text-[11px] text-slate-400">Tỷ lệ trái loại 1</div>
                <div className="text-xl font-bold text-white font-mono">92.5%</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
