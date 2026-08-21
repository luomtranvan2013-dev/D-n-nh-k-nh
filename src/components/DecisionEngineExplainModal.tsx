import React from 'react';
import { IrrigationBrainDecision } from '../types';
import { 
  Brain, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  ArrowUpRight, 
  HelpCircle, 
  Droplets, 
  Thermometer, 
  Sun, 
  ShieldAlert, 
  X,
  Gauge,
  Clock,
  Sparkles
} from 'lucide-react';

interface DecisionEngineExplainModalProps {
  decision: IrrigationBrainDecision | null;
  isOpen: boolean;
  onClose: () => void;
  onManualTrigger?: (zoneId: string, volumeMl: number) => void;
}

export const DecisionEngineExplainModal: React.FC<DecisionEngineExplainModalProps> = ({
  decision,
  isOpen,
  onClose,
  onManualTrigger
}) => {
  if (!isOpen || !decision) return null;

  const getStatusBadge = (status: 'PASS' | 'RESTRICT' | 'BLOCK' | 'BOOST') => {
    switch (status) {
      case 'PASS':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <CheckCircle2 className="w-3.5 h-3.5" /> Đạt chuẩn
          </span>
        );
      case 'BOOST':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/20">
            <ArrowUpRight className="w-3.5 h-3.5" /> Tăng định mức
          </span>
        );
      case 'RESTRICT':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <AlertTriangle className="w-3.5 h-3.5" /> Giảm / Hoãn tưới
          </span>
        );
      case 'BLOCK':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20">
            <XCircle className="w-3.5 h-3.5" /> Khóa Failsafe
          </span>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Brain className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-white">Bộ Não Quyết Định Tưới Thông Minh</h3>
                <span className="px-2 py-0.5 text-xs rounded bg-slate-800 text-slate-300 font-mono">
                  {decision.zoneName}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Minh bạch hóa logic suy luận: Đa nhân tố cây trồng, cảm biến, thời gian nghỉ & vi khí hậu
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Main Decision Highlight Banner */}
          <div className={`p-4 rounded-xl border ${
            decision.failsafeTriggered
              ? 'bg-rose-950/30 border-rose-800/60 text-rose-200'
              : decision.shouldWater
              ? 'bg-emerald-950/30 border-emerald-800/60 text-emerald-200'
              : 'bg-amber-950/20 border-amber-800/40 text-amber-200'
          }`}>
            <div className="flex items-start gap-3">
              {decision.failsafeTriggered ? (
                <ShieldAlert className="w-6 h-6 text-rose-400 shrink-0 mt-0.5" />
              ) : decision.shouldWater ? (
                <Droplets className="w-6 h-6 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <HelpCircle className="w-6 h-6 text-amber-400 shrink-0 mt-0.5" />
              )}
              <div className="space-y-1 flex-1">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold text-sm text-white">
                    {decision.failsafeTriggered
                      ? 'Trạng thái: KHÓA BƠM AN TOÀN (Failsafe Interlock)'
                      : decision.shouldWater
                      ? `Quyết định: KÍCH HOẠT TƯỚI (${decision.targetVolumeMl.toLocaleString()} ml)`
                      : 'Quyết định: BỎ QUA / TẠM HOÃN LẦN TƯỚI'}
                  </h4>
                  <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-mono">
                    Giai đoạn: {decision.stage}
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed font-sans">
                  {decision.humanExplanation}
                </p>
              </div>
            </div>
          </div>

          {/* Pulse Watering Plan (if watering) */}
          {decision.shouldWater && decision.pulsePlan.enabled && (
            <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/70 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Clock className="w-4 h-4" /> Kế Hoạch Tưới Xung Ngắt Quãng (Pulse-Soak Cycle)
                </span>
                <span className="text-xs text-slate-400">
                  Tránh đọng vũng & xói mòn giá thể
                </span>
              </div>
              <div className="grid grid-cols-3 gap-3 text-center pt-1">
                <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800">
                  <div className="text-[11px] text-slate-400">Số đợt xung</div>
                  <div className="text-base font-bold text-white">{decision.pulsePlan.pulsesCount} đợt</div>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800">
                  <div className="text-[11px] text-slate-400">Nước mỗi xung</div>
                  <div className="text-base font-bold text-emerald-400">{decision.pulsePlan.pulseVolumeMl.toLocaleString()} ml</div>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800">
                  <div className="text-[11px] text-slate-400">Nghỉ ngấm (Soak)</div>
                  <div className="text-base font-bold text-amber-400">{decision.pulsePlan.soakTimeMinutes} phút/lần</div>
                </div>
              </div>
            </div>
          )}

          {/* Decision Factors Tree */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Gauge className="w-4 h-4 text-emerald-400" /> Bảng Đối Chiếu Đa Tiêu Chí Quyết Định ({decision.decisionFactors.length} tiêu chuẩn)
              </h4>
              <span className="text-xs text-slate-400">
                Khí tượng phụ: {decision.weatherInfluence.forecastSummary}
              </span>
            </div>

            <div className="divide-y divide-slate-800 rounded-xl bg-slate-950/40 border border-slate-800 overflow-hidden">
              {decision.decisionFactors.map((factor, idx) => (
                <div key={idx} className="p-3.5 hover:bg-slate-800/30 transition-colors flex items-start gap-3 text-xs">
                  <div className="pt-0.5">
                    {getStatusBadge(factor.status)}
                  </div>
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-200">{factor.criterion}</span>
                      <div className="flex items-center gap-2 text-slate-400 font-mono text-[11px]">
                        <span>Thực tế: <strong className="text-slate-100">{factor.measuredValue}</strong></span>
                        <span>•</span>
                        <span>Chuẩn: <span className="text-slate-300">{factor.threshold}</span></span>
                      </div>
                    </div>
                    <p className="text-slate-400 text-[11px] leading-relaxed">
                      {factor.details}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-800 bg-slate-950/80">
          <div className="text-xs text-slate-400 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Mô hình tính toán theo tiêu chuẩn QCVN & cơ chế bốc thoát hơi nước FAO-56 Penman-Monteith</span>
          </div>
          <div className="flex items-center gap-2">
            {decision.shouldWater && onManualTrigger && (
              <button
                onClick={() => {
                  onManualTrigger(decision.zoneId, decision.targetVolumeMl);
                  onClose();
                }}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs flex items-center gap-1.5 shadow-lg shadow-emerald-600/30 transition-all"
              >
                <Droplets className="w-3.5 h-3.5" />
                Thực thi đợt tưới này ngay ({decision.targetVolumeMl} ml)
              </button>
            )}
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium text-xs transition-colors"
            >
              Đóng
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
