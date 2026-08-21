import React, { useState } from 'react';
import { CropBatch, GrowthStage, CareLogEntry, PlantProfile, Zone } from '../types';
import { 
  Sprout, 
  Calendar, 
  Clock, 
  Plus, 
  CheckCircle2, 
  Scissors, 
  Droplets, 
  FlaskConical, 
  Bug, 
  FileText, 
  TrendingUp, 
  Sparkles, 
  ChevronRight,
  X
} from 'lucide-react';

interface CropBatchLogsViewProps {
  cropBatches: CropBatch[];
  zones: Zone[];
  plantProfiles: PlantProfile[];
  onAddCareLog: (batchId: string, log: Omit<CareLogEntry, 'id'>) => void;
  onUpdateBatchStage: (batchId: string, stage: GrowthStage) => void;
}

export const CropBatchLogsView: React.FC<CropBatchLogsViewProps> = ({
  cropBatches,
  zones,
  plantProfiles,
  onAddCareLog,
  onUpdateBatchStage
}) => {
  const [selectedBatchId, setSelectedBatchId] = useState<string>(cropBatches[0]?.id || 'batch-tm-01');
  const [isAddLogModalOpen, setIsAddLogModalOpen] = useState(false);
  const [newLogType, setNewLogType] = useState<CareLogEntry['type']>('WATER');
  const [newLogTitle, setNewLogTitle] = useState('');
  const [newLogDesc, setNewLogDesc] = useState('');
  const [newLogPerformer, setNewLogPerformer] = useState('Kỹ sư Nông nghiệp');
  const [newWaterAmount, setNewWaterAmount] = useState<number>(300);

  const selectedBatch = cropBatches.find(b => b.id === selectedBatchId) || cropBatches[0];
  const currentZone = zones.find(z => z.id === selectedBatch?.zoneId);
  const currentProfile = plantProfiles.find(p => p.id === selectedBatch?.plantProfileId);

  const getStageBadge = (stage: GrowthStage) => {
    const map: Record<GrowthStage, { label: string; color: string }> = {
      seedling: { label: 'Cây Con', color: 'bg-teal-500/20 text-teal-300 border-teal-500/30' },
      vegetative: { label: 'Thân Lá', color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' },
      flowering: { label: 'Ra Hoa', color: 'bg-amber-500/20 text-amber-300 border-amber-500/30' },
      fruiting: { label: 'Nuôi Quả', color: 'bg-purple-500/20 text-purple-300 border-purple-500/30' },
      harvesting: { label: 'Thu Hoạch', color: 'bg-rose-500/20 text-rose-300 border-rose-500/30' }
    };
    const info = map[stage] || map.vegetative;
    return (
      <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${info.color}`}>
        {info.label}
      </span>
    );
  };

  const getLogIcon = (type: CareLogEntry['type']) => {
    switch (type) {
      case 'WATER': return <Droplets className="w-4 h-4 text-blue-400" />;
      case 'FERTILIZE': return <FlaskConical className="w-4 h-4 text-emerald-400" />;
      case 'PRUNE': return <Scissors className="w-4 h-4 text-amber-400" />;
      case 'PEST_TREATMENT': return <Bug className="w-4 h-4 text-rose-400" />;
      case 'STAGE_CHANGE': return <Sparkles className="w-4 h-4 text-purple-400" />;
      case 'HARVEST': return <TrendingUp className="w-4 h-4 text-emerald-400" />;
      default: return <FileText className="w-4 h-4 text-slate-400" />;
    }
  };

  const handleSaveLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLogTitle) return;

    onAddCareLog(selectedBatch.id, {
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16),
      type: newLogType,
      title: newLogTitle,
      description: newLogDesc,
      performer: newLogPerformer,
      waterAmountMl: newLogType === 'WATER' ? newWaterAmount : undefined
    });

    setIsAddLogModalOpen(false);
    setNewLogTitle('');
    setNewLogDesc('');
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <Sprout className="w-5 h-5" />
              </div>
              <h2 className="text-xl font-bold text-white tracking-tight">
                Nhật Ký Cây Trồng & Quản Lý Mùa Vụ (Crop Cycle Logs)
              </h2>
            </div>
            <p className="text-xs text-slate-400">
              Theo dõi tuổi cây theo ngày, ngày gieo, ngày cấy, giai đoạn sinh trưởng và toàn bộ nhật ký chăm sóc riêng cho từng lô cây trồng.
            </p>
          </div>

          <button
            onClick={() => setIsAddLogModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs flex items-center gap-1.5 shadow-lg shadow-emerald-600/30 transition-all self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Ghi Nhật Ký Chăm Sóc Mới</span>
          </button>
        </div>
      </div>

      {/* Batch Tabs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {cropBatches.map((batch) => {
          const isSelected = batch.id === selectedBatchId;
          const zone = zones.find(z => z.id === batch.zoneId);

          return (
            <div
              key={batch.id}
              onClick={() => setSelectedBatchId(batch.id)}
              className={`cursor-pointer p-5 rounded-2xl border transition-all ${
                isSelected
                  ? 'bg-slate-800/90 border-emerald-500 shadow-xl shadow-emerald-500/10 ring-2 ring-emerald-500/20'
                  : 'bg-slate-900 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-start justify-between gap-2 mb-3">
                <div>
                  <span className="font-mono text-[11px] text-emerald-400 font-semibold">{batch.batchCode}</span>
                  <h3 className="font-bold text-sm text-white">{batch.name}</h3>
                  <div className="text-xs text-slate-400">{zone?.name} • {batch.plantCount} gốc</div>
                </div>
                {getStageBadge(batch.currentStage)}
              </div>

              {/* Progress & Age Bar */}
              <div className="space-y-1.5 pt-2 border-t border-slate-800 text-xs">
                <div className="flex items-center justify-between text-slate-300">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-amber-400" /> Tuổi cây:
                  </span>
                  <strong className="text-white font-mono">{batch.currentAgeDays} ngày tuổi</strong>
                </div>
                <div className="flex items-center justify-between text-slate-400 text-[11px]">
                  <span>Gieo: {batch.sowingDate}</span>
                  <span>Thu hoạch: {batch.expectedHarvestDate}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Batch Detailed Management & Timeline */}
      {selectedBatch && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Batch Stats & Stage Transition (4 Cols) */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
              <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                <h3 className="font-bold text-sm text-white">Hồ Sơ Canh Tác Lô Cây</h3>
                <span className="font-mono text-xs text-emerald-400">{selectedBatch.batchCode}</span>
              </div>

              <div className="space-y-3 text-xs">
                <div className="flex justify-between py-1.5 border-b border-slate-800/60">
                  <span className="text-slate-400">Giống cây:</span>
                  <span className="font-semibold text-white">{selectedBatch.variety}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-800/60">
                  <span className="text-slate-400">Ngày cấy vào bầu:</span>
                  <span className="font-mono text-slate-200">{selectedBatch.transplantDate}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-800/60">
                  <span className="text-slate-400">Năng suất dự kiến:</span>
                  <span className="font-semibold text-emerald-400">{selectedBatch.targetYieldKg} kg</span>
                </div>
                {selectedBatch.actualHarvestKg && (
                  <div className="flex justify-between py-1.5 border-b border-slate-800/60">
                    <span className="text-slate-400">Đã thu hoạch:</span>
                    <span className="font-semibold text-purple-400">{selectedBatch.actualHarvestKg} kg</span>
                  </div>
                )}
                <div className="py-1.5 space-y-1">
                  <span className="text-slate-400 block">Công thức dinh dưỡng hiện tại:</span>
                  <p className="text-slate-300 bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-[11px]">
                    {selectedBatch.nutrientFormula}
                  </p>
                </div>
              </div>

              {/* Stage Transition Control */}
              <div className="space-y-2 pt-3 border-t border-slate-800">
                <label className="text-xs font-semibold text-slate-300 block">
                  Chuyển Giai Đoạn Sinh Trưởng (Tự động cập nhật hệ số tưới):
                </label>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {(['seedling', 'vegetative', 'flowering', 'fruiting', 'harvesting'] as GrowthStage[]).map((stg) => (
                    <button
                      key={stg}
                      onClick={() => onUpdateBatchStage(selectedBatch.id, stg)}
                      className={`p-2 rounded-lg border text-left capitalize transition-colors ${
                        selectedBatch.currentStage === stg
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500 font-semibold'
                          : 'bg-slate-950 text-slate-400 border-slate-800 hover:bg-slate-800'
                      }`}
                    >
                      {stg === 'seedling' ? 'Cây con (x0.55)' :
                       stg === 'vegetative' ? 'Thân lá (x1.0)' :
                       stg === 'flowering' ? 'Ra hoa (x1.15)' :
                       stg === 'fruiting' ? 'Nuôi quả (x1.30)' : 'Thu hoạch (x0.70)'}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Timeline Care Log (8 Cols) */}
          <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div>
                <h3 className="font-bold text-base text-white">
                  Dòng Thời Gian Chăm Sóc (Care Activity Timeline)
                </h3>
                <p className="text-xs text-slate-400">
                  Lịch sử can thiệp kỹ thuật, tưới phân, tỉa cành và thu hoạch
                </p>
              </div>
              <span className="text-xs text-slate-400">
                Tổng cộng: <strong className="text-white">{selectedBatch.careLogs.length} sự kiện</strong>
              </span>
            </div>

            {/* Timeline List */}
            <div className="space-y-4 relative before:absolute before:left-5 before:top-3 before:bottom-3 before:w-0.5 before:bg-slate-800">
              {selectedBatch.careLogs.map((log) => (
                <div key={log.id} className="relative flex items-start gap-4 pl-2 group">
                  {/* Icon Circle */}
                  <div className="w-7 h-7 rounded-full bg-slate-900 border-2 border-slate-700 flex items-center justify-center shrink-0 z-10 group-hover:border-emerald-500 transition-colors">
                    {getLogIcon(log.type)}
                  </div>

                  {/* Card Content */}
                  <div className="flex-1 p-4 rounded-xl bg-slate-950/70 border border-slate-800 hover:border-slate-700 transition-all space-y-1.5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                      <h4 className="font-semibold text-sm text-slate-100">{log.title}</h4>
                      <span className="text-[11px] text-slate-400 font-mono flex items-center gap-1">
                        <Calendar className="w-3 h-3" /> {log.timestamp}
                      </span>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed font-sans">
                      {log.description}
                    </p>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-900 text-[11px] text-slate-400">
                      <span>Người thực hiện: <strong className="text-slate-300">{log.performer}</strong></span>
                      {log.waterAmountMl && (
                        <span className="text-blue-400 font-mono">Đã tưới: {log.waterAmountMl} ml</span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Add Care Log Modal */}
      {isAddLogModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-2xl shadow-2xl p-6 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="font-bold text-white text-base flex items-center gap-2">
                <Plus className="w-5 h-5 text-emerald-400" /> Thêm Sự Kiện Chăm Sóc Mới
              </h3>
              <button onClick={() => setIsAddLogModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveLog} className="space-y-4 text-xs">
              <div>
                <label className="text-slate-300 font-semibold mb-1 block">Loại công việc</label>
                <select
                  value={newLogType}
                  onChange={(e) => setNewLogType(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white"
                >
                  <option value="WATER">Tưới Nước / Xả Muối</option>
                  <option value="FERTILIZE">Châm Phân Dinh Dưỡng</option>
                  <option value="PRUNE">Tỉa Nhánh / Quấn Ngọn</option>
                  <option value="PEST_TREATMENT">Phun Sinh Học Phòng Trừ Sâu Bệnh</option>
                  <option value="HARVEST">Thu Hoạch Nông Sản</option>
                  <option value="NOTE">Ghi Chú Nông Học Khác</option>
                </select>
              </div>

              <div>
                <label className="text-slate-300 font-semibold mb-1 block">Tiêu đề sự kiện</label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Tỉa chồi nách đợt 2, bổ sung Canxi-Bo..."
                  value={newLogTitle}
                  onChange={(e) => setNewLogTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white"
                />
              </div>

              <div>
                <label className="text-slate-300 font-semibold mb-1 block">Mô tả chi tiết</label>
                <textarea
                  rows={3}
                  placeholder="Ghi chú chi tiết về tình trạng cây, liều lượng, hiện tượng sinh trưởng..."
                  value={newLogDesc}
                  onChange={(e) => setNewLogDesc(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white"
                ></textarea>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 font-semibold mb-1 block">Người thực hiện</label>
                  <input
                    type="text"
                    value={newLogPerformer}
                    onChange={(e) => setNewLogPerformer(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white"
                  />
                </div>
                {newLogType === 'WATER' && (
                  <div>
                    <label className="text-slate-300 font-semibold mb-1 block">Lượng nước (ml/cây)</label>
                    <input
                      type="number"
                      value={newWaterAmount}
                      onChange={(e) => setNewWaterAmount(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white"
                    />
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddLogModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold"
                >
                  Lưu Nhật Ký
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
