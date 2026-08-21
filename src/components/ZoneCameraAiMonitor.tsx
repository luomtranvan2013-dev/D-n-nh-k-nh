import React, { useState } from 'react';
import { CameraAnomalyDetection, Zone } from '../types';
import { 
  Camera, 
  Eye, 
  CheckCircle2, 
  AlertTriangle, 
  ShieldAlert, 
  Sparkles, 
  RefreshCw, 
  Check, 
  X, 
  Maximize2,
  Lock,
  UserCheck
} from 'lucide-react';

interface ZoneCameraAiMonitorProps {
  zones: Zone[];
  anomalies: CameraAnomalyDetection[];
  onConfirmAnomaly: (id: string, actionTaken: string) => void;
  onRejectAnomaly: (id: string) => void;
}

export const ZoneCameraAiMonitor: React.FC<ZoneCameraAiMonitorProps> = ({
  zones,
  anomalies,
  onConfirmAnomaly,
  onRejectAnomaly
}) => {
  const [selectedZoneId, setSelectedZoneId] = useState<string>(zones[0]?.id || 'zone-a');
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [activeImageZoom, setActiveImageZoom] = useState<string | null>(null);

  const selectedZone = zones.find(z => z.id === selectedZoneId) || zones[0];
  const zoneAnomalies = anomalies.filter(a => a.zoneId === selectedZoneId);

  const handleSimulateScan = () => {
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
    }, 1500);
  };

  const getIssueBadge = (category: CameraAnomalyDetection['issueCategory']) => {
    switch (category) {
      case 'YELLOWING':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30">Vàng Lá</span>;
      case 'WILTING':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-500/20 text-rose-300 border border-rose-500/30">Héo Rũ</span>;
      case 'LEAF_SPOT':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-orange-500/20 text-orange-300 border border-orange-500/30">Đốm Nấm Lá</span>;
      case 'PEST':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-500/20 text-red-300 border border-red-500/30">Sâu Bệnh Phá Hoại</span>;
      default:
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">Khỏe Mạnh</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center">
                <Camera className="w-5 h-5" />
              </div>
              <h2 className="text-xl font-bold text-white tracking-tight">
                Camera AI Giám Sát Cây Trồng (Vision Intelligence)
              </h2>
            </div>
            <p className="text-xs text-slate-400">
              Nhận diện sớm lá vàng, héo rũ, đốm lá và sâu bệnh bằng thị giác máy tính với độ tin cậy cao. Yêu cầu xác nhận từ nhà vườn (Human-in-the-loop) trước khi hành động.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleSimulateScan}
              disabled={isScanning}
              className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-medium text-xs flex items-center gap-1.5 shadow-lg shadow-purple-600/30 transition-all"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isScanning ? 'animate-spin' : ''}`} />
              <span>{isScanning ? 'AI Đang Quét...' : 'Quét Camera AI Ngay'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Zone Selector Tabs */}
      <div className="flex gap-2 border-b border-slate-800 pb-3 overflow-x-auto">
        {zones.map((zone) => {
          const isSelected = zone.id === selectedZoneId;
          const count = anomalies.filter(a => a.zoneId === zone.id && a.userConfirmation === 'PENDING').length;

          return (
            <button
              key={zone.id}
              onClick={() => setSelectedZoneId(zone.id)}
              className={`px-4 py-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2 transition-all shrink-0 ${
                isSelected
                  ? 'bg-purple-600 text-white border-purple-500 shadow-lg shadow-purple-600/30'
                  : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
              }`}
            >
              <Camera className="w-3.5 h-3.5" />
              <span>{zone.name}</span>
              {count > 0 && (
                <span className="w-5 h-5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-bold flex items-center justify-center">
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Main Grid: Live Camera Stream & AI Detections */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Camera Feed View (6 Cols) */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
                <Eye className="w-4 h-4 text-purple-400" />
                <span>Trực Tiếp: Camera 0{zones.findIndex(z => z.id === selectedZoneId) + 1} - {selectedZone.name}</span>
              </div>
              <span className="flex items-center gap-1.5 text-[11px] text-emerald-400 font-mono">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span> 1080p FHD • 25 FPS
              </span>
            </div>

            {/* Camera Viewfinder */}
            <div className="relative rounded-xl overflow-hidden border border-slate-700 aspect-video bg-slate-950 group">
              <img
                src={zoneAnomalies[0]?.imageUrl || 'https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=800&q=80'}
                alt="Camera Zone"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />

              {/* Bounding Box Overlay Simulation */}
              <div className="absolute top-1/4 left-1/4 w-36 h-36 border-2 border-dashed border-amber-400 rounded-lg bg-amber-400/10 pointer-events-none flex items-start justify-between p-1.5 animate-pulse">
                <span className="bg-amber-400 text-slate-950 font-mono text-[9px] font-bold px-1 rounded">
                  AI Target (91%)
                </span>
              </div>

              {/* Viewfinder Corner Overlays */}
              <div className="absolute top-3 left-3 w-4 h-4 border-t-2 border-l-2 border-white/70 pointer-events-none"></div>
              <div className="absolute top-3 right-3 w-4 h-4 border-t-2 border-r-2 border-white/70 pointer-events-none"></div>
              <div className="absolute bottom-3 left-3 w-4 h-4 border-b-2 border-l-2 border-white/70 pointer-events-none"></div>
              <div className="absolute bottom-3 right-3 w-4 h-4 border-b-2 border-r-2 border-white/70 pointer-events-none"></div>

              {/* Action Toolbar */}
              <div className="absolute bottom-3 right-3 flex items-center gap-2">
                <button
                  onClick={() => setActiveImageZoom(zoneAnomalies[0]?.imageUrl || 'https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=1200&q=80')}
                  className="p-2 rounded-lg bg-black/60 hover:bg-black/80 text-white backdrop-blur transition-colors"
                >
                  <Maximize2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Camera Health Specs */}
            <div className="grid grid-cols-3 gap-2 text-center text-xs pt-1">
              <div className="p-2 rounded-lg bg-slate-950 border border-slate-800">
                <div className="text-[10px] text-slate-400">Góc nhìn (FOV)</div>
                <div className="font-bold text-white">120° Wide</div>
              </div>
              <div className="p-2 rounded-lg bg-slate-950 border border-slate-800">
                <div className="text-[10px] text-slate-400">Đèn hồng ngoại IR</div>
                <div className="font-bold text-emerald-400">Auto Night ON</div>
              </div>
              <div className="p-2 rounded-lg bg-slate-950 border border-slate-800">
                <div className="text-[10px] text-slate-400">Độ trễ truyền dẫn</div>
                <div className="font-bold text-white">45 ms</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: AI Diagnostic Observations & Human Confirmation (6 Cols) */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <h3 className="font-bold text-white text-base flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-purple-400" /> Kết Quả Phân Tích Thị Giác AI
                </h3>
                <p className="text-xs text-slate-400">Các bất thường được phát hiện từ dữ liệu ảnh chụp</p>
              </div>
              <span className="text-xs text-slate-400 font-mono">
                {zoneAnomalies.length} ghi nhận
              </span>
            </div>

            {zoneAnomalies.length === 0 ? (
              <div className="p-8 text-center text-slate-400 space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
                <p className="text-xs">Không có dấu hiệu sâu bệnh hay lá vàng bất thường ở khu vực này.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {zoneAnomalies.map((det) => (
                  <div
                    key={det.id}
                    className={`p-4 rounded-xl border space-y-3 transition-all ${
                      det.userConfirmation === 'PENDING'
                        ? 'bg-slate-950/90 border-amber-500/50 shadow-lg shadow-amber-500/5'
                        : det.userConfirmation === 'CONFIRMED_ACTION'
                        ? 'bg-slate-950/50 border-emerald-500/30'
                        : 'bg-slate-950/30 border-slate-800 opacity-60'
                    }`}
                  >
                    {/* Header */}
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          {getIssueBadge(det.issueCategory)}
                          <span className="text-xs font-bold text-white">{det.issueTitle}</span>
                        </div>
                        <span className="text-[11px] text-slate-400 font-mono">{det.timestamp}</span>
                      </div>

                      {/* Confidence Score Pill */}
                      <div className="text-right">
                        <div className="text-xs font-bold text-purple-300 font-mono">
                          {det.confidencePercent}%
                        </div>
                        <div className="text-[10px] text-slate-400">Độ tin cậy AI</div>
                      </div>
                    </div>

                    {/* AI Analysis Description */}
                    <p className="text-xs text-slate-300 leading-relaxed bg-slate-900/60 p-3 rounded-lg border border-slate-800">
                      {det.aiAnalysis}
                    </p>

                    {/* Suggested Action */}
                    <div className="text-xs space-y-1">
                      <span className="font-semibold text-amber-300">Đề xuất biện pháp xử lý:</span>
                      <p className="text-slate-300">{det.suggestedAction}</p>
                    </div>

                    {/* Human in the loop Confirmation Buttons */}
                    <div className="pt-2 border-t border-slate-800/80">
                      {det.userConfirmation === 'PENDING' ? (
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2">
                          <div className="text-[11px] text-slate-400 flex items-center gap-1">
                            <UserCheck className="w-3.5 h-3.5 text-amber-400" />
                            <span>Yêu cầu chủ vườn phê duyệt:</span>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => onRejectAnomaly(det.id)}
                              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-colors"
                            >
                              Báo Động Giả
                            </button>
                            <button
                              onClick={() => onConfirmAnomaly(det.id, det.suggestedAction)}
                              className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1 shadow-lg shadow-emerald-600/30 transition-all"
                            >
                              <Check className="w-3.5 h-3.5" />
                              Xác Nhận & Thực Thi
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between text-xs text-slate-400">
                          <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
                            <CheckCircle2 className="w-4 h-4" /> Đã được xác nhận bởi: {det.confirmedBy || 'Chủ vườn'}
                          </span>
                          <span className="text-[11px]">{det.confirmedAt || 'Gần đây'}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Image Zoom Modal */}
      {activeImageZoom && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-fadeIn">
          <div className="relative max-w-4xl w-full bg-slate-900 rounded-2xl overflow-hidden border border-slate-700 shadow-2xl">
            <button
              onClick={() => setActiveImageZoom(null)}
              className="absolute top-4 right-4 z-10 p-2 rounded-full bg-black/60 text-white hover:bg-black/80 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
            <img
              src={activeImageZoom}
              alt="Zoomed plant observation"
              referrerPolicy="no-referrer"
              className="w-full max-h-[80vh] object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
};
