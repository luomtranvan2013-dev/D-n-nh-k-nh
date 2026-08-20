import React, { useState } from 'react';
import { SystemLog, SystemAlert } from '../types';
import { 
  History, 
  AlertTriangle, 
  ShieldAlert, 
  Info, 
  Trash2, 
  Download, 
  Filter, 
  CheckCircle2, 
  Clock, 
  Flame, 
  Droplets,
  Zap,
  Calendar
} from 'lucide-react';

interface LogsAlertsViewProps {
  logs: SystemLog[];
  alerts: SystemAlert[];
  onDismissAlert: (id: string) => void;
  onClearLogs: () => void;
}

export const LogsAlertsView: React.FC<LogsAlertsViewProps> = ({
  logs,
  alerts,
  onDismissAlert,
  onClearLogs
}) => {
  const [filterType, setFilterType] = useState<string>('ALL');
  const [filterSeverity, setFilterSeverity] = useState<string>('ALL');

  const filteredLogs = logs.filter(log => {
    if (filterType !== 'ALL' && log.type !== filterType) return false;
    if (filterSeverity !== 'ALL' && log.severity !== filterSeverity) return false;
    return true;
  });

  const getLogIcon = (type: SystemLog['type'], severity: SystemLog['severity']) => {
    if (severity === 'CRITICAL') return <ShieldAlert className="w-4 h-4 text-rose-400" />;
    if (severity === 'WARNING') return <AlertTriangle className="w-4 h-4 text-amber-400" />;

    switch (type) {
      case 'IRRIGATION': return <Droplets className="w-4 h-4 text-cyan-400" />;
      case 'SCHEDULE': return <Calendar className="w-4 h-4 text-emerald-400" />;
      case 'ACTUATOR': return <Zap className="w-4 h-4 text-purple-400" />;
      case 'FAILSAFE': return <ShieldAlert className="w-4 h-4 text-rose-400" />;
      default: return <Info className="w-4 h-4 text-blue-400" />;
    }
  };

  const handleExportLogs = () => {
    const jsonStr = JSON.stringify(logs, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Greenhouse_Logs_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <History className="w-5 h-5 text-purple-400" />
              <h2 className="text-xl font-bold text-white tracking-tight">
                Nhật Ký Hệ Thống & Trung Tâm Cảnh Báo (Logs & Alerts Center)
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              Lưu trữ minh bạch lịch sử tưới tiêu, lượng nước tiêu thụ, can thiệp của người dùng và các quyết định bảo vệ tự động của hệ thống.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              onClick={handleExportLogs}
              className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl transition flex items-center gap-1.5 border border-slate-700"
            >
              <Download className="w-4 h-4" /> Xuất File JSON
            </button>
            <button
              onClick={onClearLogs}
              className="px-3.5 py-2 bg-rose-950/40 hover:bg-rose-900/60 text-rose-300 text-xs font-semibold rounded-xl transition flex items-center gap-1.5 border border-rose-800/60"
            >
              <Trash2 className="w-4 h-4" /> Xóa Nhật Ký
            </button>
          </div>
        </div>
      </div>

      {/* Active Alerts Banner */}
      {alerts.length > 0 && (
        <div className="space-y-2.5">
          <span className="text-xs font-bold text-rose-400 uppercase tracking-wider block">
            Cảnh Báo Đang Hoạt Động ({alerts.length}):
          </span>
          <div className="space-y-2">
            {alerts.map((alt) => (
              <div
                key={alt.id}
                className={`p-4 rounded-xl border flex items-center justify-between gap-3 ${
                  alt.severity === 'CRITICAL'
                    ? 'bg-rose-950/50 border-rose-700/80 text-rose-200'
                    : 'bg-amber-950/50 border-amber-700/80 text-amber-200'
                }`}
              >
                <div className="flex items-center gap-3">
                  <AlertTriangle className={`w-5 h-5 shrink-0 ${alt.severity === 'CRITICAL' ? 'text-rose-400 animate-pulse' : 'text-amber-400'}`} />
                  <div>
                    <h4 className="font-bold text-xs sm:text-sm text-white">{alt.title}</h4>
                    <p className="text-xs text-slate-300">{alt.message}</p>
                    <span className="text-[10px] text-slate-400 mt-0.5 block">{alt.timestamp}</span>
                  </div>
                </div>

                <button
                  onClick={() => onDismissAlert(alt.id)}
                  className="px-3 py-1.5 bg-slate-900/80 hover:bg-slate-800 text-xs font-medium rounded-lg border border-slate-700 text-slate-200 transition shrink-0"
                >
                  Bỏ Qua
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filter Bar */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 flex-wrap">
          <Filter className="w-4 h-4 text-slate-400" />
          <span className="text-slate-400 font-medium">Lọc theo loại:</span>
          {['ALL', 'IRRIGATION', 'SCHEDULE', 'FAILSAFE', 'ALERT'].map((t) => (
            <button
              key={t}
              onClick={() => setFilterType(t)}
              className={`px-3 py-1 rounded-lg font-medium transition ${
                filterType === t ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {t === 'ALL' ? 'Tất cả' : t}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-slate-400 font-medium">Mức độ:</span>
          {['ALL', 'INFO', 'WARNING', 'CRITICAL'].map((s) => (
            <button
              key={s}
              onClick={() => setFilterSeverity(s)}
              className={`px-2.5 py-1 rounded-lg font-medium transition ${
                filterSeverity === s ? 'bg-slate-700 text-white' : 'bg-slate-800 text-slate-400'
              }`}
            >
              {s === 'ALL' ? 'Tất cả' : s}
            </button>
          ))}
        </div>
      </div>

      {/* Logs Table / List */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="font-bold text-sm text-white">Danh Sách Sự Kiện Đã Ghi Nhận ({filteredLogs.length})</h3>
        </div>

        {filteredLogs.length === 0 ? (
          <div className="text-center py-10 text-slate-400 text-xs">
            Không có nhật ký nào phù hợp với bộ lọc hiện tại.
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredLogs.map((log) => (
              <div
                key={log.id}
                className="p-3 bg-slate-800/50 hover:bg-slate-800 border border-slate-700/60 rounded-xl transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-start sm:items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0">
                    {getLogIcon(log.type, log.severity)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-slate-400 text-[11px] flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {log.timestamp}
                      </span>
                      <span className={`px-1.5 py-0.2 text-[10px] font-bold rounded ${
                        log.severity === 'CRITICAL' ? 'bg-rose-500/20 text-rose-300' :
                        log.severity === 'WARNING' ? 'bg-amber-500/20 text-amber-300' :
                        'bg-blue-500/20 text-blue-300'
                      }`}>
                        {log.severity}
                      </span>
                      <span className="text-[11px] text-slate-400 font-semibold uppercase">
                        [{log.type}]
                      </span>
                    </div>
                    <p className="text-slate-200 mt-1">{log.message}</p>
                  </div>
                </div>

                {log.waterAmountMl && (
                  <span className="px-2.5 py-1 bg-cyan-950/60 border border-cyan-800 text-cyan-300 rounded-lg text-xs font-bold self-start sm:self-center shrink-0">
                    +{log.waterAmountMl} ml
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
