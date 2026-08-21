import React from 'react';
import { HardwareComponentHealth, SystemAlert, SystemLog } from '../types';
import { 
  ShieldAlert, 
  Cpu, 
  Wifi, 
  Activity, 
  Power, 
  Wrench, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  Clock, 
  RotateCcw,
  Sliders,
  ShieldCheck,
  Radio
} from 'lucide-react';

interface DeviceHealthAndFailsafeViewProps {
  hardwareHealth: HardwareComponentHealth[];
  isEmergencyStopped: boolean;
  onToggleEmergencyStop: () => void;
  alerts: SystemAlert[];
  onResolveAlert: (id: string) => void;
  logs: SystemLog[];
}

export const DeviceHealthAndFailsafeView: React.FC<DeviceHealthAndFailsafeViewProps> = ({
  hardwareHealth,
  isEmergencyStopped,
  onToggleEmergencyStop,
  alerts,
  onResolveAlert,
  logs
}) => {
  const getComponentStatusBadge = (status: HardwareComponentHealth['status']) => {
    switch (status) {
      case 'HEALTHY':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <CheckCircle2 className="w-3.5 h-3.5" /> Hoạt động tốt
          </span>
        );
      case 'DEGRADED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <AlertTriangle className="w-3.5 h-3.5" /> Cần bảo dưỡng
          </span>
        );
      case 'FAULT':
      case 'OFFLINE':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20">
            <XCircle className="w-3.5 h-3.5" /> Lỗi / Offline
          </span>
        );
    }
  };

  const getAlertSeverityBadge = (severity: SystemAlert['severity']) => {
    switch (severity) {
      case 'CRITICAL':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-500/20 text-rose-400 border border-rose-500/30">
            🚨 NGUY HIỂM (FAILSAFE)
          </span>
        );
      case 'WARNING':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30">
            ⚠️ CẢNH BÁO
          </span>
        );
      case 'INFO':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-500/20 text-blue-400 border border-blue-500/30">
            ℹ️ THÔNG TIN
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <h2 className="text-xl font-bold text-white tracking-tight">
                Trung Tâm Cảnh Báo 3 Cấp Độ & Sức Khỏe Thiết Bị (Failsafe Center)
              </h2>
            </div>
            <p className="text-xs text-slate-400">
              Phân cấp Thông tin → Cảnh báo → Nguy hiểm (Khóa an toàn). Theo dõi vi điều khiển ESP32, giờ chạy của bơm, áp lực lưu lượng và chu kỳ bảo dưỡng lọc.
            </p>
          </div>

          {/* Master Emergency Stop Switch */}
          <button
            onClick={onToggleEmergencyStop}
            className={`px-5 py-3 rounded-xl font-bold text-xs flex items-center gap-2 shadow-xl transition-all ${
              isEmergencyStopped
                ? 'bg-rose-600 hover:bg-rose-500 text-white animate-pulse border border-rose-400'
                : 'bg-slate-800 hover:bg-rose-950/80 text-rose-400 border border-rose-900/50'
            }`}
          >
            <Power className="w-4 h-4" />
            <span>{isEmergencyStopped ? 'ĐANG KHÓA AN TOÀN FAILSAFE' : 'KÍCH HOẠT KHÓA KHẨN CẤP'}</span>
          </button>
        </div>
      </div>

      {/* 3-Tier Alert Breakdown Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Tier 1: Info */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-blue-400 uppercase tracking-wider">Cấp 1: Thông Tin (Info)</span>
            <span className="px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 text-xs font-mono font-bold">
              {alerts.filter(a => a.severity === 'INFO' && !a.resolved).length}
            </span>
          </div>
          <p className="text-[11px] text-slate-400">
            Thông báo chu kỳ châm dinh dưỡng, hoàn tất lịch tưới, dữ liệu đồng bộ MQTT.
          </p>
        </div>

        {/* Tier 2: Warning */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">Cấp 2: Cảnh Báo (Warning)</span>
            <span className="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 text-xs font-mono font-bold">
              {alerts.filter(a => a.severity === 'WARNING' && !a.resolved).length}
            </span>
          </div>
          <p className="text-[11px] text-slate-400">
            Độ ẩm đất lệch chuẩn nhẹ, màng lọc đĩa tích cặn, bồn nước dưới 30%.
          </p>
        </div>

        {/* Tier 3: Critical Failsafe */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-rose-400 uppercase tracking-wider">Cấp 3: Nguy Hiểm (Failsafe)</span>
            <span className="px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-400 text-xs font-mono font-bold">
              {alerts.filter(a => a.severity === 'CRITICAL' && !a.resolved).length}
            </span>
          </div>
          <p className="text-[11px] text-slate-400">
            Cảm biến mất kết nối, bồn cạn dưới 15%, bơm chạy khô (Lưu lượng = 0). Tự khóa bơm ngay lập tức!
          </p>
        </div>
      </div>

      {/* Main Grid: Hardware Components (7 Cols) & Active Alerts (5 Cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Hardware Health Cards (7 Cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="font-bold text-white text-base flex items-center gap-2">
                <Cpu className="w-5 h-5 text-emerald-400" /> Bảng Sức Khỏe Thiết Bị Phần Cứng
              </h3>
              <span className="text-xs text-slate-400">
                {hardwareHealth.length} module giám sát
              </span>
            </div>

            <div className="space-y-3">
              {hardwareHealth.map((hw) => (
                <div
                  key={hw.id}
                  className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 hover:border-slate-700 transition-all space-y-2.5"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="font-bold text-sm text-white">{hw.name}</div>
                      <div className="text-xs text-slate-400 flex items-center gap-3">
                        <span className="font-mono text-emerald-400">{hw.category}</span>
                        <span>•</span>
                        <span>Cập nhật: {hw.lastPing}</span>
                        {hw.rssi && (
                          <>
                            <span>•</span>
                            <span className="flex items-center gap-1 font-mono text-blue-400">
                              <Wifi className="w-3 h-3" /> {hw.rssi} dBm
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="self-start sm:self-auto">
                      {getComponentStatusBadge(hw.status)}
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed font-sans bg-slate-900/50 p-2.5 rounded-lg border border-slate-800/80">
                    {hw.details}
                  </p>

                  {/* Runtime & Maintenance Tracker */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/60 text-[11px] text-slate-400">
                    <div>
                      Giờ hoạt động tích lũy: <strong className="text-slate-200">{hw.operatingHoursTotal || 0} giờ</strong>
                    </div>
                    {hw.maintenanceDue && (
                      <div className="text-amber-400 font-semibold flex items-center gap-1">
                        <Wrench className="w-3.5 h-3.5" /> Chu kỳ bảo dưỡng đang đến hạn
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Active Multilevel Alerts & Failsafe Log (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="font-bold text-white text-base flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-rose-400" /> Cảnh Báo Đang Kích Hoạt
              </h3>
              <span className="text-xs text-slate-400 font-mono">
                {alerts.filter(a => !a.resolved).length} cảnh báo chưa xử lý
              </span>
            </div>

            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
              {alerts.length === 0 ? (
                <div className="p-8 text-center text-slate-400 space-y-2">
                  <ShieldCheck className="w-8 h-8 text-emerald-400 mx-auto" />
                  <p className="text-xs">Hệ thống an toàn 100%. Không có cảnh báo tồn đọng.</p>
                </div>
              ) : (
                alerts.map((alert) => (
                  <div
                    key={alert.id}
                    className={`p-4 rounded-xl border space-y-2 transition-all ${
                      alert.resolved
                        ? 'bg-slate-950/40 border-slate-800 opacity-60'
                        : alert.severity === 'CRITICAL'
                        ? 'bg-rose-950/30 border-rose-800/60'
                        : alert.severity === 'WARNING'
                        ? 'bg-amber-950/30 border-amber-800/60'
                        : 'bg-blue-950/30 border-blue-800/60'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          {getAlertSeverityBadge(alert.severity)}
                        </div>
                        <h4 className="font-bold text-sm text-white pt-1">{alert.title}</h4>
                      </div>
                      <span className="text-[10px] text-slate-400 font-mono">{alert.timestamp}</span>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed font-sans">
                      {alert.message}
                    </p>

                    {!alert.resolved && (
                      <div className="pt-2 flex justify-end">
                        <button
                          onClick={() => onResolveAlert(alert.id)}
                          className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-colors"
                        >
                          Đánh dấu Đã xử lý
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
