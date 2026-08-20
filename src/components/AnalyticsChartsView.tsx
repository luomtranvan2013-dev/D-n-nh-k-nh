import React, { useState } from 'react';
import { HistoryDataPoint, SoakComparisonData, Zone } from '../types';
import { 
  LineChart, 
  Droplets, 
  Thermometer, 
  Calendar, 
  Layers, 
  ArrowUpRight, 
  Clock, 
  Sparkles,
  RefreshCw,
  Info
} from 'lucide-react';

interface AnalyticsChartsViewProps {
  historyData: HistoryDataPoint[];
  soakData: SoakComparisonData[];
  zones: Zone[];
}

export const AnalyticsChartsView: React.FC<AnalyticsChartsViewProps> = ({
  historyData,
  soakData,
  zones
}) => {
  const [timeRange, setTimeRange] = useState<'24h' | '7d' | '30d'>('24h');
  const [activeZoneKey, setActiveZoneKey] = useState<'all' | 'zoneA' | 'zoneB' | 'zoneC'>('all');

  const totalWaterMl = historyData.reduce((acc, curr) => acc + curr.waterUsedMl, 0);
  const avgTemp = (historyData.reduce((acc, curr) => acc + curr.airTemp, 0) / (historyData.length || 1)).toFixed(1);
  const avgHumidity = (historyData.reduce((acc, curr) => acc + curr.airHumidity, 0) / (historyData.length || 1)).toFixed(0);

  // SVG Chart Dimensions
  const svgWidth = 800;
  const svgHeight = 260;
  const padding = { top: 20, right: 30, bottom: 40, left: 50 };
  const graphWidth = svgWidth - padding.left - padding.right;
  const graphHeight = svgHeight - padding.top - padding.bottom;

  // Compute points for Multi-Zone Soil Moisture
  const minMoisture = 30;
  const maxMoisture = 90;
  const moistureScaleY = (val: number) => {
    return padding.top + graphHeight - ((val - minMoisture) / (maxMoisture - minMoisture)) * graphHeight;
  };
  const scaleX = (index: number, total: number) => {
    return padding.left + (index / (total - 1 || 1)) * graphWidth;
  };

  const lineA = historyData.map((d, i) => `${scaleX(i, historyData.length)},${moistureScaleY(d.soilMoistureZoneA)}`).join(' ');
  const lineB = historyData.map((d, i) => `${scaleX(i, historyData.length)},${moistureScaleY(d.soilMoistureZoneB)}`).join(' ');
  const lineC = historyData.map((d, i) => `${scaleX(i, historyData.length)},${moistureScaleY(d.soilMoistureZoneC)}`).join(' ');

  // Climate (Temp & Humidity) points
  const minTemp = 15;
  const maxTemp = 40;
  const tempScaleY = (val: number) => padding.top + graphHeight - ((val - minTemp) / (maxTemp - minTemp)) * graphHeight;
  const tempLine = historyData.map((d, i) => `${scaleX(i, historyData.length)},${tempScaleY(d.airTemp)}`).join(' ');

  const minHum = 40;
  const maxHum = 100;
  const humScaleY = (val: number) => padding.top + graphHeight - ((val - minHum) / (maxHum - minHum)) * graphHeight;
  const humLine = historyData.map((d, i) => `${scaleX(i, historyData.length)},${humScaleY(d.airHumidity)}`).join(' ');

  // Soak curve
  const soakLine = soakData.map((d, i) => `${scaleX(i, soakData.length)},${moistureScaleY(d.soilMoisture)}`).join(' ');

  return (
    <div className="space-y-6 pb-12">
      {/* Header & Range Filter */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <LineChart className="w-5 h-5 text-emerald-400" />
              <h2 className="text-xl font-bold text-white tracking-tight">
                Biểu Đồ Phân Tích & Dữ Liệu Lịch Sử (Telemetry Analytics)
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              Theo dõi biến thiên độ ẩm đất theo từng khu vực, nhiệt độ vi khí hậu và đường cong thấm nước sau tưới.
            </p>
          </div>

          <div className="flex rounded-xl bg-slate-800 p-1 text-xs font-semibold self-start sm:self-auto border border-slate-700">
            {(['24h', '7d', '30d'] as const).map((r) => (
              <button
                key={r}
                onClick={() => setTimeRange(r)}
                className={`px-3 py-1.5 rounded-lg transition ${
                  timeRange === r ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
                }`}
              >
                {r === '24h' ? '24 Giờ' : r === '7d' ? '7 Ngày' : '30 Ngày'}
              </button>
            ))}
          </div>
        </div>

        {/* Highlight Stats Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4 pt-4 border-t border-slate-800 text-xs">
          <div className="p-3 bg-slate-800/50 rounded-xl border border-slate-700/60 flex items-center justify-between">
            <span className="text-slate-400">Tổng Nước Đã Tưới:</span>
            <strong className="text-cyan-400 text-sm font-bold">{totalWaterMl.toLocaleString()} ml</strong>
          </div>
          <div className="p-3 bg-slate-800/50 rounded-xl border border-slate-700/60 flex items-center justify-between">
            <span className="text-slate-400">Nhiệt Độ Trung Bình:</span>
            <strong className="text-orange-400 text-sm font-bold">{avgTemp}°C</strong>
          </div>
          <div className="p-3 bg-slate-800/50 rounded-xl border border-slate-700/60 flex items-center justify-between">
            <span className="text-slate-400">Độ Ẩm KK Trung Bình:</span>
            <strong className="text-teal-400 text-sm font-bold">{avgHumidity}%</strong>
          </div>
        </div>
      </div>

      {/* 1. SOIL MOISTURE MULTI-ZONE CHART */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-base text-white flex items-center gap-2">
              <Droplets className="w-4 h-4 text-emerald-400" />
              <span>Biến Thiên Độ Ẩm Đất Theo Từng Khu Vực (% VWC)</span>
            </h3>
            <p className="text-xs text-slate-400">Đường chuẩn mục tiêu tối ưu (65%) và ngưỡng khóa an toàn (80%)</p>
          </div>

          {/* Legend */}
          <div className="flex items-center gap-4 text-xs">
            <span className="flex items-center gap-1.5 text-rose-400 font-semibold">
              <span className="w-3 h-3 rounded-full bg-rose-500"></span> Khu A (Cà chua)
            </span>
            <span className="flex items-center gap-1.5 text-emerald-400 font-semibold">
              <span className="w-3 h-3 rounded-full bg-emerald-500"></span> Khu B (Rau cải)
            </span>
            <span className="flex items-center gap-1.5 text-amber-400 font-semibold">
              <span className="w-3 h-3 rounded-full bg-amber-500"></span> Khu C (Dâu tây)
            </span>
          </div>
        </div>

        {/* SVG Responsive Container */}
        <div className="w-full overflow-x-auto">
          <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full h-auto text-xs select-none">
            {/* Grid & Reference lines */}
            <line x1={padding.left} y1={moistureScaleY(80)} x2={svgWidth - padding.right} y2={moistureScaleY(80)} stroke="#f43f5e" strokeDasharray="4 4" strokeWidth="1.5" />
            <text x={padding.left + 5} y={moistureScaleY(80) - 5} fill="#f43f5e" fontSize="10">Khóa Úng Nước (80%)</text>

            <line x1={padding.left} y1={moistureScaleY(65)} x2={svgWidth - padding.right} y2={moistureScaleY(65)} stroke="#10b981" strokeDasharray="4 4" strokeWidth="1.5" />
            <text x={padding.left + 5} y={moistureScaleY(65) - 5} fill="#10b981" fontSize="10">Mục Tiêu Tối Ưu (65%)</text>

            <line x1={padding.left} y1={moistureScaleY(45)} x2={svgWidth - padding.right} y2={moistureScaleY(45)} stroke="#f59e0b" strokeDasharray="4 4" strokeWidth="1.5" />
            <text x={padding.left + 5} y={moistureScaleY(45) - 5} fill="#f59e0b" fontSize="10">Ngưỡng Khô (45%)</text>

            {/* Y Axis ticks */}
            {[30, 45, 65, 80, 90].map((val) => (
              <g key={val}>
                <line x1={padding.left} y1={moistureScaleY(val)} x2={svgWidth - padding.right} y2={moistureScaleY(val)} stroke="#334155" strokeWidth="0.5" />
                <text x={padding.left - 10} y={moistureScaleY(val) + 4} fill="#94a3b8" textAnchor="end" fontSize="10">{val}%</text>
              </g>
            ))}

            {/* Polylines for Zones */}
            <polyline fill="none" stroke="#f43f5e" strokeWidth="2.5" points={lineA} />
            <polyline fill="none" stroke="#10b981" strokeWidth="2.5" points={lineB} />
            <polyline fill="none" stroke="#f59e0b" strokeWidth="2.5" points={lineC} />

            {/* Data points */}
            {historyData.map((d, i) => (
              <g key={i}>
                <circle cx={scaleX(i, historyData.length)} cy={moistureScaleY(d.soilMoistureZoneA)} r="3.5" fill="#f43f5e" />
                <circle cx={scaleX(i, historyData.length)} cy={moistureScaleY(d.soilMoistureZoneB)} r="3.5" fill="#10b981" />
                <circle cx={scaleX(i, historyData.length)} cy={moistureScaleY(d.soilMoistureZoneC)} r="3.5" fill="#f59e0b" />
                {/* X Axis Time Labels */}
                <text x={scaleX(i, historyData.length)} y={svgHeight - 15} fill="#94a3b8" textAnchor="middle" fontSize="10">{d.time}</text>
              </g>
            ))}
          </svg>
        </div>
      </div>

      {/* 2. SPECIAL: SOAK & ABSORPTION CURVE (Trước và sau khi tưới) */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-teal-950/40 border border-teal-800/40 rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="font-bold text-base text-teal-300 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-teal-400" />
              <span>Đường Cong Ngấm Nước: So Sánh Độ Ẩm TRƯỚC và SAU Khi Tưới</span>
            </h3>
            <p className="text-xs text-slate-300">
              Minh chứng cơ chế tưới ngắt quãng (Pulse-Soak): Nước thấm đều vào vùng rễ mà không bị trôi bề mặt.
            </p>
          </div>
          <span className="px-3 py-1 bg-teal-500/20 text-teal-300 border border-teal-500/30 rounded-full text-xs font-semibold self-start sm:self-auto">
            Hiệu Suất Hấp Thụ 94%
          </span>
        </div>

        {/* Soak SVG */}
        <div className="w-full overflow-x-auto">
          <svg viewBox={`0 0 ${svgWidth} 200`} className="w-full h-auto text-xs select-none">
            {/* Target Line */}
            <line x1={padding.left} y1={moistureScaleY(65) - 30} x2={svgWidth - padding.right} y2={moistureScaleY(65) - 30} stroke="#10b981" strokeDasharray="3 3" strokeWidth="1" />
            <text x={svgWidth - padding.right - 10} y={moistureScaleY(65) - 35} fill="#10b981" textAnchor="end" fontSize="10">Target (65%)</text>

            <polyline fill="none" stroke="#2dd4bf" strokeWidth="3" points={soakData.map((d, i) => `${scaleX(i, soakData.length)},${moistureScaleY(d.soilMoisture) - 30}`).join(' ')} />

            {soakData.map((d, i) => {
              const cx = scaleX(i, soakData.length);
              const cy = moistureScaleY(d.soilMoisture) - 30;
              return (
                <g key={i}>
                  <circle cx={cx} cy={cy} r="4.5" fill="#2dd4bf" stroke="#0f172a" strokeWidth="2" />
                  <text x={cx} y={cy - 10} fill="#ffffff" textAnchor="middle" fontSize="11" fontWeight="bold">
                    {d.soilMoisture}%
                  </text>
                  <text x={cx} y={185} fill="#94a3b8" textAnchor="middle" fontSize="9">
                    {d.timeOffsetMin <= 0 ? `${d.timeOffsetMin}m` : `+${d.timeOffsetMin}m`}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Timeline Events list */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2 pt-2 text-xs">
          {soakData.slice(0, 4).map((d, i) => (
            <div key={i} className="p-2.5 bg-slate-800/60 rounded-xl border border-slate-700/60 text-slate-300">
              <span className="text-teal-400 font-bold block">{d.timeOffsetMin <= 0 ? `${d.timeOffsetMin} phút` : `+${d.timeOffsetMin} phút`}</span>
              <p className="text-[11px] text-slate-400 mt-0.5">{d.eventDescription}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 3. TEMPERATURE & AIR HUMIDITY 24H */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="font-bold text-base text-white flex items-center gap-2">
              <Thermometer className="w-4 h-4 text-orange-400" />
              <span>Nhiệt Độ (°C) & Độ Ẩm Không Khí (%RH)</span>
            </h3>
            <p className="text-xs text-slate-400">Đối chiếu nhiệt độ nhà kính với nhịp đóng mở quạt thông gió & phun sương</p>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <span className="flex items-center gap-1.5 text-orange-400 font-semibold">
              <span className="w-3 h-3 rounded-full bg-orange-500"></span> Nhiệt Độ (°C)
            </span>
            <span className="flex items-center gap-1.5 text-cyan-400 font-semibold">
              <span className="w-3 h-3 rounded-full bg-cyan-500"></span> Độ Ẩm Không Khí (%)
            </span>
          </div>
        </div>

        <div className="w-full overflow-x-auto">
          <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full h-auto text-xs select-none">
            {/* Grid */}
            {[20, 25, 30, 35].map((val) => (
              <g key={val}>
                <line x1={padding.left} y1={tempScaleY(val)} x2={svgWidth - padding.right} y2={tempScaleY(val)} stroke="#334155" strokeWidth="0.5" />
                <text x={padding.left - 10} y={tempScaleY(val) + 4} fill="#f97316" textAnchor="end" fontSize="10">{val}°C</text>
              </g>
            ))}

            <polyline fill="none" stroke="#f97316" strokeWidth="2.5" points={tempLine} />
            <polyline fill="none" stroke="#06b6d4" strokeWidth="2.5" strokeDasharray="3 3" points={humLine} />

            {historyData.map((d, i) => (
              <g key={i}>
                <circle cx={scaleX(i, historyData.length)} cy={tempScaleY(d.airTemp)} r="3.5" fill="#f97316" />
                <circle cx={scaleX(i, historyData.length)} cy={humScaleY(d.airHumidity)} r="3" fill="#06b6d4" />
                <text x={scaleX(i, historyData.length)} y={svgHeight - 15} fill="#94a3b8" textAnchor="middle" fontSize="10">{d.time}</text>
              </g>
            ))}
          </svg>
        </div>
      </div>
    </div>
  );
};
