import React, { useState, useEffect, useMemo } from 'react';
import { SensorData, Zone, PlantProfile, PestThreat, AiPestAnalysisResult, ActuatorDevice, UserRole, NationalCropLookupResult, NationalPlantAuditResult } from '../types';
import { evaluatePestAndDiseaseRisks } from '../services/pestRiskEngine';
import { lookupNationalCropProfile, auditNationalPlantStatus } from '../services/nationalAgriService';
import { 
  Sparkles, 
  Send, 
  Bot, 
  User, 
  Stethoscope, 
  CheckCircle2, 
  AlertTriangle,
  Loader2,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Bug,
  Droplets,
  Wind,
  Sun,
  Activity,
  Flame,
  FileText,
  ChevronRight,
  Info,
  Sliders,
  Sprout,
  Calendar,
  Award,
  Search,
  Check,
  BadgeCheck,
  BookOpen,
  FlaskConical,
  Thermometer,
  Layers
} from 'lucide-react';

interface AiAssistantViewProps {
  sensorData: SensorData;
  zones: Zone[];
  selectedZoneId?: string;
  plantProfiles: PlantProfile[];
  scheduleInfo: string;
  devices?: ActuatorDevice[];
  onToggleDevice?: (deviceId: string) => void;
  onAddLog?: (type: any, message: string, severity?: any) => void;
  userRole?: UserRole;
  onUpdateProfiles?: (profiles: PlantProfile[]) => void;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

export const AiAssistantView: React.FC<AiAssistantViewProps> = ({
  sensorData,
  zones,
  selectedZoneId = 'zone-a',
  plantProfiles,
  scheduleInfo,
  devices = [],
  onToggleDevice,
  onAddLog,
  userRole = 'owner',
  onUpdateProfiles
}) => {
  const [activeTab, setActiveTab] = useState<'pest-warning' | 'national-checkbot' | 'advisor-chat' | 'diagnosis'>('pest-warning');
  const [activeZoneId, setActiveZoneId] = useState<string>(selectedZoneId);

  // National checkbot state
  const [customCropQuery, setCustomCropQuery] = useState('');
  const [isCropSearching, setIsCropSearching] = useState(false);
  const [cropResult, setCropResult] = useState<NationalCropLookupResult | null>(null);
  const [cropSearchError, setCropSearchError] = useState<string | null>(null);

  // Live Audit State
  const [isAuditingLive, setIsAuditingLive] = useState(false);
  const [liveAuditResult, setLiveAuditResult] = useState<NationalPlantAuditResult | null>(null);

  const selectedZone = zones.find(z => z.id === activeZoneId) || zones[0];
  const currentProfile = plantProfiles.find(p => p.id === selectedZone?.plantProfileId) || plantProfiles[0];

  // Evaluate Live Pest & Disease Risk Engine
  const pestAnalysis: AiPestAnalysisResult = useMemo(() => {
    return evaluatePestAndDiseaseRisks(sensorData, zones, plantProfiles);
  }, [sensorData, zones, plantProfiles]);

  // Deep Gemini AI Pest Warning State
  const [deepPestReport, setDeepPestReport] = useState<string | null>(null);
  const [isPestLoading, setIsPestLoading] = useState(false);
  const [pestObservationNote, setPestObservationNote] = useState('');
  const [selectedThreatDetail, setSelectedThreatDetail] = useState<PestThreat | null>(null);

  // Chat Advisor State
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-msg',
      sender: 'assistant',
      text: `Xin chào! Tôi là Trợ lý AI Nông Nghiệp & Cảnh Báo Sâu Bệnh Nhà Kính Thông Minh.

Tôi đang giám sát vi khí hậu thời gian thực cho **${selectedZone?.name || 'Khu Trồng'}** (${currentProfile?.name || 'Cây trồng'}):
- Nhiệt độ: **${sensorData.airTemp.toFixed(1)}°C** | Độ ẩm: **${sensorData.airHumidity}%**
- Áp suất hơi thiếu hụt (VPD): **${pestAnalysis.vpdKpa} kPa** | Điểm sương: **${pestAnalysis.dewPoint}°C**
- Mức nguy cơ dịch hại tổng thể: **${pestAnalysis.overallRiskLevel} (${pestAnalysis.overallRiskScore}%)**

Bạn có thể yêu cầu tôi lập phác đồ phòng trừ sinh học sớm, giải thích nguy cơ đọng sương, hoặc chẩn đoán triệu chứng cây trồng!`,
      timestamp: 'Vừa xong'
    }
  ]);
  const [inputQuery, setInputQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Diagnostic tool state
  const [diagSymptoms, setDiagSymptoms] = useState('');
  const [diagResult, setDiagResult] = useState<string | null>(null);
  const [isDiagLoading, setIsDiagLoading] = useState(false);

  // Search arbitrary crop in National Agricultural Database
  const handleLookupCrop = async (cropQuery?: string) => {
    const q = (cropQuery || customCropQuery).trim();
    if (!q) return;

    setIsCropSearching(true);
    setCropSearchError(null);
    setCropResult(null);

    try {
      const data = await lookupNationalCropProfile(q);
      setCropResult(data);
    } catch (err: any) {
      setCropSearchError(err.message || 'Lỗi khi tra cứu dữ liệu cây trồng');
    } finally {
      setIsCropSearching(false);
    }
  };

  // 1-Click Save Looked Up Crop into Greenhouse Profiles
  const handleSaveToProfiles = () => {
    if (!cropResult || !onUpdateProfiles) return;

    const newProfile: PlantProfile = {
      id: `plant-${Date.now()}`,
      name: cropResult.name,
      scientificName: cropResult.scientificName,
      variety: cropResult.variety,
      stage: cropResult.stage,
      minSoilMoisture: cropResult.minSoilMoisture,
      targetSoilMoisture: cropResult.targetSoilMoisture,
      maxSoilMoisture: cropResult.maxSoilMoisture,
      idealTempMin: cropResult.idealTempMin,
      idealTempMax: cropResult.idealTempMax,
      idealHumidityMin: cropResult.idealHumidityMin,
      idealHumidityMax: cropResult.idealHumidityMax,
      targetVpdMin: cropResult.targetVpdMin,
      targetVpdMax: cropResult.targetVpdMax,
      baseWaterMl: cropResult.baseWaterMl,
      minRestMinutes: cropResult.minRestMinutes,
      recommendedWateringsPerDay: cropResult.recommendedWateringsPerDay,
      fertilizerPlan: cropResult.fertilizerPlan,
      idealEc: cropResult.idealEc,
      idealPh: cropResult.idealPh,
      cycleDays: cropResult.cycleDays,
      nationalStandardRef: cropResult.nationalStandardRef,
      notes: cropResult.agronomicHighlights?.join('. '),
      diseaseResistance: cropResult.keyPestsAndDiseases
    };

    onUpdateProfiles([...plantProfiles, newProfile]);
    if (onAddLog) {
      onAddLog('SYSTEM', `Checkbot đã thêm cây trồng tùy ý: "${newProfile.name}" vào danh sách hồ sơ`, 'INFO');
    }
    setMitigationSuccessMsg(`Đã thêm thành công hồ sơ cây trồng: ${newProfile.name} vào hệ thống!`);
    setCropResult(null);
  };

  // Perform Live National Audit for Selected Zone
  const handleTriggerLiveAudit = async () => {
    setIsAuditingLive(true);
    setLiveAuditResult(null);

    try {
      const res = await auditNationalPlantStatus(
        currentProfile,
        sensorData,
        selectedZone,
        pestAnalysis.vpdKpa
      );
      setLiveAuditResult(res);

      if (onAddLog) {
        onAddLog('SYSTEM', `AI Kiểm Định Chuẩn Quốc Gia [${currentProfile.name}]: Đạt ${res.healthScore} điểm (${res.complianceStatus})`, res.complianceStatus === 'DAT_CHUAN' ? 'INFO' : 'WARNING');
      }
    } catch (err: any) {
      console.error(err);
    } finally {
      setIsAuditingLive(false);
    }
  };

  // Auto mitigation trigger state
  const [mitigationSuccessMsg, setMitigationSuccessMsg] = useState<string | null>(null);

  const sampleQuestions = [
    'Phân tích nguy cơ bệnh mốc sương với độ ẩm hiện tại',
    'Chỉ số VPD hiện tại có thuận lợi cho nhện đỏ không?',
    'Cách pha chế dung dịch tỏi ớt gừng xịt phòng bọ trĩ',
    'Khi nào nên bật quạt để chống ngưng tụ sương trên lá?'
  ];

  // Request Deep Gemini AI Pest Analysis
  const handleDeepPestScan = async () => {
    setIsPestLoading(true);
    setDeepPestReport(null);

    try {
      const response = await fetch('/api/ai/pest-warning', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sensorData,
          selectedZone,
          profile: currentProfile,
          threats: pestAnalysis.threats,
          vpdKpa: pestAnalysis.vpdKpa,
          dewPoint: pestAnalysis.dewPoint,
          customNote: pestObservationNote
        })
      });

      const data = await response.json();
      if (data.analysis) {
        setDeepPestReport(data.analysis);
      } else {
        setDeepPestReport('Đã hoàn thành phân tích các điều kiện vi khí hậu hiện tại.');
      }

      if (onAddLog) {
        onAddLog('ALERT', `AI Gemini đã lập Báo cáo Cảnh báo Sâu bệnh Sớm & Phác đồ IPM cho ${selectedZone?.name}.`, 'INFO');
      }
    } catch (error) {
      console.error('Deep pest scan error:', error);
      setDeepPestReport(`BÁO CÁO PHÂN TÍCH NHANH:
- Nguy cơ vi khí hậu: Độ ẩm ${sensorData.airHumidity}% và nhiệt độ ${sensorData.airTemp.toFixed(1)}°C.
- Khuyến nghị: Duy trì thông gió định kỳ để giữ độ ẩm dưới 75%, ưu tiên phun phòng sinh học Trichoderma hoặc Nano Bạc 15ppm.`);
    } finally {
      setIsPestLoading(false);
    }
  };

  // Chat message submit
  const handleSendMessage = async (queryText?: string) => {
    const textToSend = queryText || inputQuery;
    if (!textToSend.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputQuery('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/ai/advise', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: textToSend,
          zone: selectedZone,
          profile: currentProfile,
          sensorData,
          scheduleInfo
        })
      });

      const data = await response.json();
      const assistantMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: 'assistant',
        text: data.advice || 'Hệ thống đã phân tích các chỉ số môi trường, hiện đang ở trạng thái an toàn.',
        timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, assistantMsg]);
    } catch (error) {
      console.error('AI advise fetch error:', error);
      const errorMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        sender: 'assistant',
        text: `Hiện tại nhiệt độ là ${sensorData.airTemp.toFixed(1)}°C và ẩm độ là ${sensorData.airHumidity}%. ${
          sensorData.airHumidity > 80 
            ? 'Độ ẩm cao có nguy cơ nảy mầm bào tử mốc sương, đề xuất bật quạt thông gió.' 
            : 'Môi trường vi khí hậu đang cân bằng ổn định.'
        }`,
        timestamp: 'Vừa xong'
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  // Symptom diagnosis submit
  const handleDiagnose = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!diagSymptoms.trim() || isDiagLoading) return;

    setIsDiagLoading(true);
    setDiagResult(null);

    try {
      const response = await fetch('/api/ai/diagnose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          symptoms: diagSymptoms,
          plantName: currentProfile.name,
          growthStage: currentProfile.stage
        })
      });
      const data = await response.json();
      setDiagResult(data.diagnosis || 'Không phát hiện bất thường nghiêm trọng.');
    } catch (error) {
      console.error('Diagnose error:', error);
      setDiagResult('Khuyến nghị kiểm tra lỗ thoát nước đáy chậu và thông thoáng gốc cây.');
    } finally {
      setIsDiagLoading(false);
    }
  };

  // Trigger hardware auto mitigation (e.g. Fan or Mist)
  const handleExecuteMitigation = (threat: PestThreat) => {
    if (!threat.actuatorIntervention) return;

    if (threat.actuatorIntervention.action === 'FAN_ON') {
      const fan = devices.find(d => d.type === 'FAN' || d.type === 'fan');
      if (fan && onToggleDevice && !fan.state) {
        onToggleDevice(fan.id);
      }
    } else if (threat.actuatorIntervention.action === 'MIST_PULSE') {
      const mist = devices.find(d => d.type === 'MIST' || d.type === 'mist');
      if (mist && onToggleDevice && !mist.state) {
        onToggleDevice(mist.id);
      }
    }

    setMitigationSuccessMsg(`Đã kích hoạt hành động can thiệp: ${threat.actuatorIntervention.description}`);
    if (onAddLog) {
      onAddLog('FAILSAFE', `Kích hoạt can thiệp phòng ngừa dịch hại [${threat.name}]: ${threat.actuatorIntervention.description}`, 'WARNING');
    }

    setTimeout(() => {
      setMitigationSuccessMsg(null);
    }, 6000);
  };

  const getRiskBadge = (level: PestThreat['riskLevel']) => {
    switch (level) {
      case 'CRITICAL':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40 animate-pulse">NGUY CƠ KHẨN CẤP</span>;
      case 'HIGH':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-orange-500/20 text-orange-300 border border-orange-500/40">NGUY CƠ CAO</span>;
      case 'MODERATE':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">CẢNH BÁO SỚM</span>;
      default:
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">AN TOÀN</span>;
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner Header */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-rose-500 via-amber-500 to-emerald-500 text-white flex items-center justify-center shadow-lg shadow-rose-500/20">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                  AI Cảnh Báo Sớm Sâu Bệnh & Phòng Trừ Sinh Học (IPM)
                </h2>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-teal-500/20 text-teal-300 border border-teal-500/30">
                  Gemini 3.7 Flash Engine
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-300">
                Phân tích liên tục áp suất hơi thiếu hụt (VPD), điểm sương, độ ẩm đất và dự báo trước 24-48 giờ nguy cơ dịch hại.
              </p>
            </div>
          </div>

          {/* Zone Selector */}
          <div className="flex items-center gap-2 bg-slate-800/90 p-1.5 rounded-xl border border-slate-700">
            <span className="text-xs text-slate-400 pl-2">Khu vực:</span>
            <select
              value={activeZoneId}
              onChange={(e) => setActiveZoneId(e.target.value)}
              className="bg-slate-900 text-white text-xs font-semibold rounded-lg px-2.5 py-1.5 border border-slate-700 focus:outline-none focus:border-emerald-500 cursor-pointer"
            >
              {zones.map((z) => (
                <option key={z.id} value={z.id}>
                  {z.name} ({plantProfiles.find(p => p.id === z.plantProfileId)?.name || 'Cây'})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Sub Navigation Bar */}
        <div className="mt-5 pt-4 border-t border-slate-800 flex gap-2 overflow-x-auto no-scrollbar text-xs">
          <button
            onClick={() => setActiveTab('national-checkbot')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold transition ${
              activeTab === 'national-checkbot'
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md shadow-emerald-600/30'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-white border border-slate-700'
            }`}
          >
            <Bot className="w-4 h-4 text-emerald-300" />
            <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
            <span>Checkbot Cây Trồng & Chuẩn Quốc Gia</span>
          </button>

          <button
            onClick={() => setActiveTab('pest-warning')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold transition ${
              activeTab === 'pest-warning'
                ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-white border border-slate-700'
            }`}
          >
            <Bug className="w-4 h-4" />
            <span>Ma Trận Sâu Bệnh ({pestAnalysis.threats.filter(t => t.riskScore >= 45).length} Mối Nguy)</span>
          </button>

          <button
            onClick={() => setActiveTab('advisor-chat')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold transition ${
              activeTab === 'advisor-chat'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-white border border-slate-700'
            }`}
          >
            <Bot className="w-4 h-4" />
            <span>Chat AI Cố Vấn Nông Nghiệp</span>
          </button>

          <button
            onClick={() => setActiveTab('diagnosis')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold transition ${
              activeTab === 'diagnosis'
                ? 'bg-teal-600 text-white shadow-md shadow-teal-600/30'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-white border border-slate-700'
            }`}
          >
            <Stethoscope className="w-4 h-4" />
            <span>Chẩn Đoán Bệnh</span>
          </button>
        </div>
      </div>

      {/* Action confirmation alert if any */}
      {mitigationSuccessMsg && (
        <div className="bg-emerald-900/90 border border-emerald-500/50 rounded-xl p-3.5 text-xs text-emerald-100 flex items-center justify-between animate-fade-in shadow-lg">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <span className="font-semibold">{mitigationSuccessMsg}</span>
          </div>
          <button 
            onClick={() => setMitigationSuccessMsg(null)}
            className="text-xs text-emerald-300 hover:text-white font-bold underline"
          >
            Đóng
          </button>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 0: NATIONAL AGRICULTURAL CHECKBOT & ARBITRARY CROP   */}
      {/* ========================================================= */}
      {activeTab === 'national-checkbot' && (
        <div className="space-y-6">
          {/* Top Feature Overview Card */}
          <div className="bg-gradient-to-r from-emerald-950/60 via-slate-900 to-teal-950/60 border border-emerald-800/60 rounded-2xl p-5 shadow-lg space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-900/80 text-emerald-200 border border-emerald-700/60">
                  <Award className="w-3.5 h-3.5 text-amber-400" /> Dữ Liệu Nông Nghiệp Quốc Gia Việt Nam
                </span>
                <h3 className="text-lg font-bold text-white mt-1.5">
                  Checkbot Thêm Cây Tùy Ý & Kiểm Định Chuẩn Quốc Gia (TCVN / QCVN)
                </h3>
                <p className="text-xs text-slate-300 mt-1 max-w-2xl">
                  Nhập bất kỳ loại cây trồng nào để AI tự động tra cứu chỉ số sinh học chuẩn Khuyến Nông (ngưỡng ẩm đất, nhiệt độ, VPD, lượng nước tưới, EC/pH và phác đồ phân bón). Đồng thời đối chiếu số liệu cảm biến hiện tại của nhà kính với chuẩn quốc gia.
                </p>
              </div>

              <button
                onClick={handleTriggerLiveAudit}
                disabled={isAuditingLive}
                className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold rounded-xl transition flex items-center gap-2 shadow-lg shadow-emerald-900/30 whitespace-nowrap self-start md:self-auto"
              >
                {isAuditingLive ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Đang kiểm định...</span>
                  </>
                ) : (
                  <>
                    <Activity className="w-4 h-4 text-emerald-200" />
                    <span>Kiểm Định Ngay Vùng Đang Chọn</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Section 1: Arbitrary Crop Lookup Tool */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
              <Bot className="w-5 h-5 text-emerald-400" />
              <h4 className="font-bold text-base text-white">Tra Cứu & Thêm Cây Trồng Tùy Ý</h4>
            </div>

            {/* Search Bar */}
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={customCropQuery}
                  onChange={(e) => setCustomCropQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleLookupCrop();
                  }}
                  placeholder="Nhập tên cây trồng bất kỳ (Ví dụ: Dưa lưới Huỳnh Long, Lan Hồ Điệp, Sầu Riêng con, Rau bina...)"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-10 pr-3 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                />
              </div>
              <button
                type="button"
                disabled={isCropSearching || !customCropQuery.trim()}
                onClick={() => handleLookupCrop()}
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold rounded-xl transition flex items-center gap-2 shadow-md shadow-emerald-900/30 whitespace-nowrap"
              >
                {isCropSearching ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Đang xử lý...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-amber-300" />
                    <span>AI Tra Cứu Quốc Gia</span>
                  </>
                )}
              </button>
            </div>

            {/* Quick Sample Chips */}
            <div className="flex flex-wrap items-center gap-1.5 pt-1 text-xs">
              <span className="text-[11px] text-slate-400 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-emerald-400" /> Gợi ý nhanh:
              </span>
              {[
                'Dưa lưới Huỳnh Long',
                'Hoa Lan Hồ Điệp',
                'Cây Sầu Riêng con',
                'Ớt hiểm cay',
                'Rau bina Chân Vịt',
                'Dâu tây Hana Mộc Châu',
                'Cà chua bi bạch tuộc',
                'Cây Trà Hoa Vàng',
                'Nấm Đông Trùng Hạ Thảo'
              ].map((crop, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setCustomCropQuery(crop);
                    handleLookupCrop(crop);
                  }}
                  className="px-2.5 py-1 bg-slate-800 hover:bg-emerald-950/60 hover:text-emerald-300 hover:border-emerald-700/60 border border-slate-700 rounded-lg text-slate-300 text-[11px] transition"
                >
                  + {crop}
                </button>
              ))}
            </div>

            {/* Error banner */}
            {cropSearchError && (
              <div className="p-3 bg-rose-950/40 border border-rose-800 rounded-xl text-xs text-rose-200 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-400 flex-shrink-0" />
                <span>{cropSearchError}</span>
              </div>
            )}

            {/* Searching indicator */}
            {isCropSearching && (
              <div className="p-8 text-center space-y-3 bg-slate-800/30 rounded-2xl border border-slate-800">
                <RefreshCw className="w-8 h-8 text-emerald-400 animate-spin mx-auto" />
                <h4 className="text-sm font-bold text-white">Đang kết nối Dữ liệu Nông nghiệp Quốc gia...</h4>
                <p className="text-xs text-slate-400 max-w-md mx-auto">
                  Trích xuất Quy chuẩn kỹ thuật TCVN, tính toán ngưỡng ẩm đất tối ưu, VPD và phác đồ dinh dưỡng cho "{customCropQuery}".
                </p>
              </div>
            )}

            {/* Search Result Card */}
            {cropResult && !isCropSearching && (
              <div className="bg-slate-800/80 border border-emerald-700/60 rounded-2xl p-5 space-y-4 shadow-xl">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-slate-700 pb-3">
                  <div>
                    <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800">
                      {cropResult.variety}
                    </span>
                    <h4 className="text-lg font-bold text-white mt-1">{cropResult.name}</h4>
                    <p className="text-xs text-slate-400 italic">{cropResult.scientificName}</p>
                  </div>

                  <div className="text-right">
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-900/60 text-emerald-200 border border-emerald-700/60 inline-block">
                      Chu kỳ vụ: {cropResult.cycleDays} ngày
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 p-2.5 bg-emerald-950/40 border border-emerald-800/60 rounded-xl text-xs text-emerald-200">
                  <Award className="w-4 h-4 text-amber-400 flex-shrink-0" />
                  <div>
                    <strong className="text-white block">Căn cứ Quy chuẩn Quốc Gia:</strong>
                    <span className="text-[11px] text-slate-300">{cropResult.nationalStandardRef}</span>
                  </div>
                </div>

                {/* Metrics Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-700">
                    <span className="text-slate-400 text-[10px] block">Độ Ẩm Đất Tưới</span>
                    <div className="flex items-baseline gap-1 mt-0.5">
                      <span className="text-amber-400 font-bold">{cropResult.minSoilMoisture}%</span>
                      <span className="text-slate-500">→</span>
                      <span className="text-emerald-400 font-bold text-base">{cropResult.targetSoilMoisture}%</span>
                      <span className="text-slate-500">→</span>
                      <span className="text-rose-400 font-bold">{cropResult.maxSoilMoisture}%</span>
                    </div>
                  </div>

                  <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-700">
                    <span className="text-slate-400 text-[10px] block">Nhiệt & Ẩm Khí Lý Tưởng</span>
                    <strong className="text-white block mt-0.5">{cropResult.idealTempMin}°C - {cropResult.idealTempMax}°C</strong>
                    <span className="text-cyan-300 text-[11px] block mt-0.5">RH {cropResult.idealHumidityMin}% - {cropResult.idealHumidityMax}%</span>
                  </div>

                  <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-700">
                    <span className="text-slate-400 text-[10px] block">Lượng Nước & Nghỉ</span>
                    <strong className="text-white block mt-0.5">{cropResult.baseWaterMl} ml / lần</strong>
                    <span className="text-slate-400 text-[11px] block mt-0.5">{cropResult.recommendedWateringsPerDay} lần/ngày (Nghỉ {cropResult.minRestMinutes}p)</span>
                  </div>
                </div>

                <div className="p-3 bg-purple-950/30 border border-purple-800/40 rounded-xl text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-purple-300 flex items-center gap-1">
                      <FlaskConical className="w-3.5 h-3.5 text-purple-400" /> Dinh Dưỡng NPK Chuẩn:
                    </span>
                    <span className="text-purple-200">EC: {cropResult.idealEc} | pH: {cropResult.idealPh}</span>
                  </div>
                  <p className="text-slate-300 text-[11px]">{cropResult.fertilizerPlan}</p>
                </div>

                {/* 1-Click Add Action */}
                <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-700">
                  <button
                    onClick={() => setCropResult(null)}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs rounded-xl"
                  >
                    Đóng
                  </button>
                  <button
                    onClick={handleSaveToProfiles}
                    className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition flex items-center gap-2 shadow-lg shadow-emerald-900/30"
                  >
                    <Check className="w-4 h-4" />
                    <span>Lưu & Thêm Vào Hồ Sơ Nhà Kính</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Section 2: Live Status Audit against National Standards */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-teal-400" />
                <h4 className="font-bold text-base text-white">
                  Kiểm Định Tình Trạng Thực Tế Theo Chuẩn Quốc Gia ({selectedZone?.name} - {currentProfile?.name})
                </h4>
              </div>
              <button
                onClick={handleTriggerLiveAudit}
                disabled={isAuditingLive}
                className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl transition flex items-center gap-1.5 border border-slate-700"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isAuditingLive ? 'animate-spin' : ''}`} />
                <span>Cập Nhật Đánh Giá</span>
              </button>
            </div>

            {liveAuditResult ? (
              <div className="space-y-4 text-xs">
                <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <span className="text-[11px] text-slate-400 block">Điểm Sức Khỏe Sinh Học:</span>
                    <div className="flex items-baseline gap-2 mt-0.5">
                      <span className="text-3xl font-extrabold text-white">{liveAuditResult.healthScore}</span>
                      <span className="text-slate-400">/ 100 Điểm</span>
                    </div>
                  </div>

                  <div>
                    <span className={`px-3 py-1.5 rounded-xl font-bold text-xs inline-flex items-center gap-1.5 ${
                      liveAuditResult.complianceStatus === 'DAT_CHUAN'
                        ? 'bg-emerald-950 text-emerald-300 border border-emerald-600'
                        : liveAuditResult.complianceStatus === 'CAN_HIEU_CHINH'
                        ? 'bg-amber-950 text-amber-300 border border-amber-600'
                        : 'bg-rose-950 text-rose-300 border border-rose-600'
                    }`}>
                      <BadgeCheck className="w-4 h-4" />
                      {liveAuditResult.complianceStatus === 'DAT_CHUAN' ? 'ĐẠT CHUẨN QUỐC GIA' :
                       liveAuditResult.complianceStatus === 'CAN_HIEU_CHINH' ? 'CẦN HIỆU CHỈNH VI KHÍ HẬU' : 'CẢNH BÁO NGUY CƠ'}
                    </span>
                  </div>
                </div>

                <div className="p-3 bg-slate-800/50 rounded-xl border border-slate-700/60">
                  <strong className="text-slate-300 block mb-1">Nhận Định Tình Trạng Sinh Trưởng:</strong>
                  <p className="text-slate-300 leading-relaxed">{liveAuditResult.growthEvaluation}</p>
                </div>

                <div className="border border-slate-800 rounded-xl overflow-hidden">
                  <div className="bg-slate-800/80 px-3 py-2 font-semibold text-slate-300 border-b border-slate-800 text-[11px]">
                    Bảng Đối Chiếu Chỉ Số Cảm Biến Thực Tế vs Chuẩn Nông Nghiệp Quốc Gia
                  </div>
                  <div className="divide-y divide-slate-800/60">
                    {liveAuditResult.metricsComparison?.map((m, idx) => (
                      <div key={idx} className="p-3 bg-slate-900/60 flex items-start justify-between gap-3 text-xs">
                        <div>
                          <strong className="text-white block">{m.metric}</strong>
                          <span className="text-slate-400 text-[11px]">Đo được: <strong className="text-emerald-300">{m.actual}</strong> | Chuẩn: {m.standard}</span>
                          <p className="text-slate-300 text-[11px] mt-0.5">{m.evaluation}</p>
                        </div>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold whitespace-nowrap ${
                          m.status === 'OPTIMAL' ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' :
                          m.status === 'SLIGHT_DEV' ? 'bg-amber-950 text-amber-300 border border-amber-800' :
                          'bg-rose-950 text-rose-300 border border-rose-800'
                        }`}>
                          {m.status === 'OPTIMAL' ? 'Tối ưu' : m.status === 'SLIGHT_DEV' ? 'Lệch nhẹ' : 'Cảnh báo'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {liveAuditResult.immediateInterventions && liveAuditResult.immediateInterventions.length > 0 && (
                  <div className="p-3.5 bg-emerald-950/30 border border-emerald-800/50 rounded-xl space-y-1.5">
                    <strong className="text-emerald-300 block text-xs flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-amber-400" /> Hành Động Khuyến Nghị Can Thiệp Ngay:
                    </strong>
                    <ul className="list-disc list-inside space-y-1 text-slate-300 text-[11px]">
                      {liveAuditResult.immediateInterventions.map((act, i) => (
                        <li key={i}>{act}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ) : (
              <div className="p-6 bg-slate-950/60 rounded-xl border border-slate-800 text-center space-y-2">
                <Award className="w-8 h-8 text-slate-500 mx-auto" />
                <h5 className="text-sm font-bold text-slate-200">Chưa Thực Hiện Kiểm Định Cho Vùng Này</h5>
                <p className="text-xs text-slate-400 max-w-md mx-auto">
                  Bấm nút "Kiểm Định Ngay Vùng Đang Chọn" ở trên để AI đối chiếu số liệu cảm biến hiện tại với Tiêu chuẩn Nông nghiệp Quốc gia {currentProfile.nationalStandardRef || 'TCVN'}.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 1: PEST WARNING MATRIX & BIOCONTROL IPM PROTOCOLS     */}
      {/* ========================================================= */}
      {activeTab === 'pest-warning' && (
        <div className="space-y-6">
          {/* Microclimate Live Health Gauges */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Overall Risk Score */}
            <div className={`rounded-2xl p-4.5 border shadow-sm ${
              pestAnalysis.overallRiskScore >= 75
                ? 'bg-rose-950/30 border-rose-500/50'
                : pestAnalysis.overallRiskScore >= 50
                ? 'bg-amber-950/30 border-amber-500/50'
                : 'bg-emerald-950/30 border-emerald-500/40'
            }`}>
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-300">Chỉ Số Rủi Ro Tổng Hợp</span>
                {getRiskBadge(pestAnalysis.overallRiskLevel)}
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className={`text-3xl font-extrabold tracking-tight ${
                  pestAnalysis.overallRiskScore >= 75 ? 'text-rose-400' : pestAnalysis.overallRiskScore >= 50 ? 'text-amber-400' : 'text-emerald-400'
                }`}>
                  {pestAnalysis.overallRiskScore}%
                </span>
                <span className="text-xs text-slate-400">Nguy cơ sâu bệnh</span>
              </div>
              <div className="mt-3 w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                <div 
                  className={`h-2 rounded-full transition-all duration-500 ${
                    pestAnalysis.overallRiskScore >= 75 ? 'bg-rose-500' : pestAnalysis.overallRiskScore >= 50 ? 'bg-amber-500' : 'bg-emerald-500'
                  }`}
                  style={{ width: `${pestAnalysis.overallRiskScore}%` }}
                ></div>
              </div>
            </div>

            {/* VPD Gauge */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4.5 shadow-sm">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-300">Áp Suất Hơi Thiếu Hụt (VPD)</span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                  pestAnalysis.vpdKpa < 0.4 
                    ? 'bg-blue-500/20 text-blue-300' 
                    : pestAnalysis.vpdKpa > 1.5 
                    ? 'bg-rose-500/20 text-rose-300' 
                    : 'bg-emerald-500/20 text-emerald-300'
                }`}>
                  {pestAnalysis.vpdKpa < 0.4 ? 'Quá Ẩm (Nấm hại)' : pestAnalysis.vpdKpa > 1.5 ? 'Khô Nóng (Nhện hại)' : 'Tối Ưu (0.8 - 1.2)'}
                </span>
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-white tracking-tight">{pestAnalysis.vpdKpa}</span>
                <span className="text-xs text-slate-400">kPa</span>
              </div>
              <p className="mt-2 text-[11px] text-slate-400">
                {pestAnalysis.vpdKpa < 0.4 
                  ? '⚠️ Hơi nước bão hòa, cây khó thoát hơi, dễ phát sinh nấm mốc.'
                  : pestAnalysis.vpdKpa > 1.5
                  ? '⚠️ Không khí quá khô, tăng áp lực bốc thoát hơi, bọ trĩ phát triển mạnh.'
                  : '✅ Khoảng áp suất lý tưởng cho quang hợp và vận chuyển khoáng chất.'}
              </p>
            </div>

            {/* Dew Point & Condensation */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4.5 shadow-sm">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-300">Điểm Sương & Đọng Nước</span>
                {pestAnalysis.condensationRisk ? (
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                    Nguy Cơ Đọng Sương
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300">
                    Lá Khô Ráo
                  </span>
                )}
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-white tracking-tight">{pestAnalysis.dewPoint}°C</span>
                <span className="text-xs text-slate-400">Nhiệt độ đọng sương</span>
              </div>
              <p className="mt-2 text-[11px] text-slate-400">
                Chênh lệch với nhiệt độ khí: <strong className="text-slate-200">{(sensorData.airTemp - pestAnalysis.dewPoint).toFixed(1)}°C</strong>.
                {pestAnalysis.condensationRisk ? ' Bào tử nấm có thể nảy mầm nhanh trên màng nước bề mặt.' : ' Không đọng màng nước trên lá.'}
              </p>
            </div>

            {/* Microclimate Quick Summary */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4.5 shadow-sm flex flex-col justify-between">
              <div>
                <span className="text-xs font-medium text-slate-300">Tổng Quan Môi Trường</span>
                <p className="mt-1.5 text-xs text-slate-300 leading-relaxed line-clamp-3">
                  {pestAnalysis.summary}
                </p>
              </div>
              <button
                onClick={handleDeepPestScan}
                disabled={isPestLoading}
                className="mt-3 w-full py-2 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 disabled:opacity-50 text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-1.5 shadow-sm"
              >
                {isPestLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 text-amber-300" />}
                <span>Quét Phân Tích Chuyên Sâu</span>
              </button>
            </div>
          </div>

          {/* Deep Gemini AI Analysis Report (If generated) */}
          {deepPestReport && (
            <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-teal-950/40 border border-teal-700/50 rounded-2xl p-5 sm:p-6 shadow-xl animate-fade-in space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-teal-500/20 text-teal-300 flex items-center justify-center">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm sm:text-base text-white">
                      Báo Cáo Phân Tích Sâu Bệnh & Phác Đồ IPM Chi Tiết Từ Gemini 3.7 Flash
                    </h3>
                    <span className="text-[11px] text-teal-400">Tạo lúc: {new Date().toLocaleTimeString('vi-VN')}</span>
                  </div>
                </div>
                <button
                  onClick={() => setDeepPestReport(null)}
                  className="text-xs text-slate-400 hover:text-white px-2.5 py-1 rounded bg-slate-800"
                >
                  Thu Gọn
                </button>
              </div>

              <div className="text-xs sm:text-sm text-slate-200 leading-relaxed whitespace-pre-line bg-slate-950/60 p-4 sm:p-5 rounded-xl border border-slate-800/80 font-mono">
                {deepPestReport}
              </div>
            </div>
          )}

          {/* Threat Cards List */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base text-white flex items-center gap-2">
                  <Bug className="w-4 h-4 text-rose-400" />
                  <span>Ma Trận Mối Nguy Hại Sâu Bệnh & Hành Động Phòng Ngừa</span>
                </h3>
                <p className="text-xs text-slate-400">
                  Đối chiếu điều kiện sinh thái của từng loại nấm khuẩn và côn trùng với thông số cảm biến hiện tại.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {pestAnalysis.threats.map((threat) => (
                <div
                  key={threat.id}
                  className={`bg-slate-900/90 border rounded-2xl p-5 shadow-sm transition flex flex-col justify-between ${
                    threat.riskScore >= 75
                      ? 'border-rose-500/50 bg-rose-950/10 hover:border-rose-500'
                      : threat.riskScore >= 45
                      ? 'border-amber-500/40 bg-amber-950/10 hover:border-amber-500'
                      : 'border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="space-y-3">
                    {/* Header: Name, Scientific name & Risk badge */}
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="font-bold text-sm sm:text-base text-white">{threat.name}</h4>
                          <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
                            {threat.category === 'FUNGAL' ? 'Nấm Hại' : threat.category === 'BACTERIAL' ? 'Vi Khuẩn' : 'Côn Trùng Chích Hút'}
                          </span>
                        </div>
                        <span className="text-xs italic text-teal-400 font-serif">{threat.scientificName}</span>
                      </div>
                      <div className="flex flex-col items-end gap-1 shrink-0">
                        {getRiskBadge(threat.riskLevel)}
                        <span className="text-xs font-bold text-slate-300">{threat.riskScore}%</span>
                      </div>
                    </div>

                    {/* Sensor Match Reason */}
                    <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700/80 text-xs text-slate-200 space-y-1">
                      <div className="font-semibold text-amber-300 flex items-center gap-1.5">
                        <Activity className="w-3.5 h-3.5" />
                        <span>Đối Chiếu Cảm Biến:</span>
                      </div>
                      <p className="text-slate-300 leading-relaxed">{threat.currentMatchReason}</p>
                    </div>

                    {/* Favorable Conditions */}
                    <div className="text-xs text-slate-400">
                      <strong className="text-slate-300">Điều kiện bùng phát:</strong> {threat.favorableConditions}
                    </div>

                    {/* Early Symptoms */}
                    <div className="space-y-1 text-xs">
                      <strong className="text-slate-300 block">Dấu hiệu nhận biết sớm:</strong>
                      <ul className="list-disc list-inside text-slate-400 space-y-0.5">
                        {threat.symptoms.map((s, idx) => (
                          <li key={idx} className="leading-relaxed">{s}</li>
                        ))}
                      </ul>
                    </div>

                    {/* Organic Biocontrol Remedy */}
                    <div className="p-3 bg-emerald-950/30 border border-emerald-600/30 rounded-xl text-xs space-y-1">
                      <span className="font-bold text-emerald-400 flex items-center gap-1">
                        <Sprout className="w-3.5 h-3.5" /> Phác Đồ Sinh Học (Hữu Cơ An Toàn):
                      </span>
                      <p className="text-emerald-200/90 leading-relaxed font-medium">
                        {threat.organicRemedy}
                      </p>
                    </div>
                  </div>

                  {/* Footer Hardware Intervention Action Button */}
                  {threat.actuatorIntervention && (
                    <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between gap-3">
                      <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
                        <Wind className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                        <span className="line-clamp-1">{threat.actuatorIntervention.description}</span>
                      </div>
                      <button
                        onClick={() => handleExecuteMitigation(threat)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition shrink-0 flex items-center gap-1 shadow-sm ${
                          threat.riskScore >= 70
                            ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-600/30'
                            : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
                        }`}
                      >
                        <span>Thực Hiện Can Thiệp</span>
                        <ChevronRight className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Quick Observation Note Box for AI */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-3">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-emerald-400" />
              <h4 className="font-bold text-sm text-white">Ghi Chú Triệu Chứng Khi Thăm Vườn (Gửi Vào Prompt AI)</h4>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={pestObservationNote}
                onChange={(e) => setPestObservationNote(e.target.value)}
                placeholder="Ví dụ: Quan sát thấy chóp lá cà chua có vệt vàng nhẹ, mép dưới lá dâu hơi quăn..."
                className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
              />
              <button
                onClick={handleDeepPestScan}
                disabled={isPestLoading}
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-2 shadow-sm"
              >
                {isPestLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                <span>Gửi Ghi Chú & Quét AI</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 2: GEMINI AI AGRICULTURAL ADVISOR CHAT               */}
      {/* ========================================================= */}
      {activeTab === 'advisor-chat' && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl flex flex-col h-[650px] shadow-sm overflow-hidden">
          {/* Chat Messages Log */}
          <div className="flex-1 p-4 sm:p-5 overflow-y-auto space-y-4 text-xs sm:text-sm">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.sender === 'assistant' && (
                  <div className="w-8 h-8 rounded-xl bg-teal-500/20 text-teal-300 flex items-center justify-center shrink-0">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div className={`max-w-[85%] rounded-2xl p-3.5 leading-relaxed whitespace-pre-line ${
                  msg.sender === 'user'
                    ? 'bg-emerald-600 text-white rounded-br-none shadow-sm'
                    : 'bg-slate-800/80 border border-slate-700/80 text-slate-200 rounded-bl-none'
                }`}>
                  {msg.text}
                  <span className={`block text-[10px] mt-1.5 ${msg.sender === 'user' ? 'text-emerald-200 text-right' : 'text-slate-400'}`}>
                    {msg.timestamp}
                  </span>
                </div>

                {msg.sender === 'user' && (
                  <div className="w-8 h-8 rounded-xl bg-slate-700 text-slate-300 flex items-center justify-center shrink-0">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            ))}

            {isLoading && (
              <div className="flex gap-3 justify-start items-center text-xs text-slate-400">
                <div className="w-8 h-8 rounded-xl bg-teal-500/20 text-teal-300 flex items-center justify-center">
                  <Loader2 className="w-4 h-4 animate-spin" />
                </div>
                <span>Gemini 3.7 Flash AI đang phân tích dữ liệu vi khí hậu và lập khuyến nghị...</span>
              </div>
            )}
          </div>

          {/* Quick Suggestions Chips */}
          <div className="p-3 bg-slate-950/60 border-t border-slate-800 flex gap-2 overflow-x-auto no-scrollbar text-xs">
            {sampleQuestions.map((q, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(q)}
                disabled={isLoading}
                className="px-3 py-1.5 rounded-full bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-slate-700 whitespace-nowrap transition"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input Box */}
          <div className="p-3 bg-slate-900 border-t border-slate-800 flex gap-2">
            <input
              type="text"
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="Nhập câu hỏi về sâu bệnh, điều hòa nhiệt độ, độ ẩm hoặc lịch tưới..."
              disabled={isLoading}
              className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-emerald-500"
            />
            <button
              onClick={() => handleSendMessage()}
              disabled={isLoading || !inputQuery.trim()}
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white rounded-xl font-bold transition flex items-center gap-1.5"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 3: PLANT DOCTOR & SYMPTOM DIAGNOSIS                  */}
      {/* ========================================================= */}
      {activeTab === 'diagnosis' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Input Symptom Form */}
          <div className="lg:col-span-1 bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex items-center gap-2">
              <Stethoscope className="w-5 h-5 text-teal-400" />
              <h3 className="font-bold text-base text-white">Chẩn Đoán Bệnh Qua Triệu Chứng</h3>
            </div>
            <p className="text-xs text-slate-300">
              Mô tả chi tiết các triệu chứng bất thường quan sát được trên lá, thân hoặc rễ để AI phân tích nguyên nhân và cách trị.
            </p>

            <form onSubmit={handleDiagnose} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-medium mb-1">Cây Đang Chọn</label>
                <div className="p-2.5 bg-slate-800 rounded-xl text-white font-semibold border border-slate-700">
                  {currentProfile.name} ({currentProfile.variety}) - Giai đoạn: {currentProfile.stage}
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Triệu Chứng Quan Sát Thấy</label>
                <textarea
                  rows={4}
                  required
                  value={diagSymptoms}
                  onChange={(e) => setDiagSymptoms(e.target.value)}
                  placeholder="Ví dụ: Mặt dưới lá xuất hiện bột trắng xám mỏng, chóp lá hơi cháy vàng nâu, cây hơi rũ vào ban ngày dù đất vẫn ẩm..."
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              {/* Sample Symptom Buttons */}
              <div className="space-y-1">
                <span className="text-[11px] text-slate-400 font-medium">Mẫu triệu chứng phổ biến:</span>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    'Đốm xám mốc sương mép lá',
                    'Bột trắng trên mặt lá',
                    'Chấm vàng li ti mạng nhện',
                    'Lá héo rũ gốc thâm đen'
                  ].map((smp, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setDiagSymptoms(smp)}
                      className="px-2 py-1 rounded bg-slate-800 text-[11px] text-slate-300 hover:bg-slate-700 border border-slate-700"
                    >
                      {smp}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={isDiagLoading || !diagSymptoms.trim()}
                className="w-full py-2.5 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white font-bold rounded-xl transition flex items-center justify-center gap-2 shadow-md shadow-teal-600/20"
              >
                {isDiagLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                <span>Chẩn Đoán Bệnh Ngay</span>
              </button>
            </form>
          </div>

          {/* Right: Diagnosis Result Box */}
          <div className="lg:col-span-2 bg-slate-900/90 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-sm">
            <div className="flex items-center gap-2 border-b border-slate-800 pb-3 mb-4">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              <h3 className="font-bold text-base text-white">Kết Quả Phân Tích & Hướng Dẫn Điều Trị</h3>
            </div>

            {diagResult ? (
              <div className="p-4 sm:p-5 bg-slate-950/70 border border-slate-800 rounded-xl text-xs sm:text-sm leading-relaxed whitespace-pre-line text-slate-200 font-mono">
                {diagResult}
              </div>
            ) : (
              <div className="h-64 flex flex-col items-center justify-center text-center text-slate-400 space-y-2">
                <Stethoscope className="w-10 h-10 text-slate-600" />
                <p className="text-xs">Vui lòng nhập triệu chứng bên trái và bấm "Chẩn Đoán Bệnh Ngay" để nhận phân tích chi tiết.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
