import React, { useState } from 'react';
import { BotActionPreview, Zone, PlantProfile, SensorData, CropBatch } from '../types';
import { 
  Bot, 
  Send, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle, 
  Droplets, 
  X, 
  HelpCircle, 
  Calendar, 
  ArrowRight,
  ShieldAlert,
  Play,
  RotateCcw
} from 'lucide-react';
import { evaluateIrrigationDecisionBrain } from '../services/irrigationDecisionBrain';

interface Message {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  timestamp: string;
  actionPreview?: BotActionPreview;
}

interface SystemWideBotModalProps {
  isOpen: boolean;
  onClose: () => void;
  zones: Zone[];
  plantProfiles: PlantProfile[];
  sensorData: SensorData;
  cropBatches: CropBatch[];
  onExecuteBotAction: (preview: BotActionPreview) => void;
}

export const SystemWideBotModal: React.FC<SystemWideBotModalProps> = ({
  isOpen,
  onClose,
  zones,
  plantProfiles,
  sensorData,
  cropBatches,
  onExecuteBotAction
}) => {
  const [inputQuery, setInputQuery] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome-msg',
      sender: 'bot',
      text: 'Xin chào! Tôi là Trợ Lý Nông Nghiệp Thông Minh IoT. Bạn có thể hỏi về tình trạng độ ẩm 24h, lý do hệ thống hoãn tưới ("Tại sao không tưới?"), hoặc ra lệnh điều khiển có xem trước & xác nhận an toàn.',
      timestamp: 'Vừa xong'
    }
  ]);
  const [isProcessing, setIsProcessing] = useState(false);

  if (!isOpen) return null;

  const quickPrompts = [
    'Tại sao sáng nay hệ thống không tưới?',
    'Độ ẩm cà chua 24 giờ qua thế nào?',
    'Tưới cho Khu A 400 ml/cây dinh dưỡng A+B',
    'Zone nào đang có nguy cơ thiếu nước?'
  ];

  const handleSendMessage = (textToSend?: string) => {
    const query = textToSend || inputQuery;
    if (!query.trim()) return;

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputQuery('');
    setIsProcessing(true);

    setTimeout(() => {
      processBotQuery(query);
      setIsProcessing(false);
    }, 600);
  };

  const processBotQuery = (query: string) => {
    const qLower = query.toLowerCase();
    let replyText = '';
    let preview: BotActionPreview | undefined = undefined;

    // Case 1: Why did the system not water / Why system did that?
    if (qLower.includes('tại sao') || qLower.includes('không tưới') || qLower.includes('lý do')) {
      const zoneA = zones[0];
      const profileA = plantProfiles[0];
      const batchA = cropBatches[0];
      const decision = evaluateIrrigationDecisionBrain(zoneA, profileA, sensorData, batchA);

      replyText = `Phân tích quyết định cho ${zoneA.name}: \n\n${decision.humanExplanation}`;
    }
    // Case 2: Water command with Preview & Confirm
    else if (qLower.includes('tưới') || qLower.includes('bơm')) {
      let targetZone = zones[0];
      if (qLower.includes('khu b') || qLower.includes('dâu')) targetZone = zones[1] || zones[0];
      else if (qLower.includes('khu c') || qLower.includes('dưa')) targetZone = zones[2] || zones[0];

      const matchMl = query.match(/\d+/);
      const amountMl = matchMl ? Number(matchMl[0]) : 350;
      const totalLiters = Number(((amountMl * targetZone.potCount) / 1000).toFixed(2));

      replyText = `Tôi đã tạo bản xem trước lệnh tưới cho ${targetZone.name}. Vui lòng kiểm tra thông số và bấm Xác Nhận để truyền lệnh xuống ESP32.`;
      preview = {
        actionType: 'TRIGGER_WATER',
        targetZoneId: targetZone.id,
        targetZoneName: targetZone.name,
        parameters: {
          volumePerPlantMl: amountMl,
          totalLiters,
          potCount: targetZone.potCount,
          mode: 'BALANCED_AB'
        },
        previewMessage: `Kích hoạt van ${targetZone.name} • ${amountMl} ml/cây (Tổng ${totalLiters} Lít cho ${targetZone.potCount} bầu) • Dinh dưỡng A+B`,
        requiresConfirmation: true
      };
    }
    // Case 3: Moisture status / Risk check
    else if (qLower.includes('độ ẩm') || qLower.includes('nguy cơ') || qLower.includes('thiếu nước')) {
      const dryZones = zones.filter(z => z.soilMoisture < 50);
      if (dryZones.length > 0) {
        replyText = `Hiện có ${dryZones.length} khu vực có độ ẩm đất dưới 50%: ${dryZones.map(z => `${z.name} (${z.soilMoisture}%)`).join(', ')}. Khuyến nghị chuẩn bị chu kỳ tưới bù ẩm.`;
      } else {
        replyText = `Tất cả 4 phân khu đều đang duy trì độ ẩm lý tưởng (Khu A: ${zones[0]?.soilMoisture}%, Khu B: ${zones[1]?.soilMoisture}%, Khu C: ${zones[2]?.soilMoisture}%). Không có nguy cơ thiếu nước.`;
      }
    }
    // Default reply
    else {
      replyText = `Tôi đã ghi nhận câu hỏi: "${query}". Dữ liệu toàn hệ thống hiện tại ổn định. Nhiệt độ không khí: ${sensorData.airTemp}°C, Độ ẩm: ${sensorData.airHumidity}%, Bồn nước: ${sensorData.waterTankLevel}%.`;
    }

    const botMsg: Message = {
      id: `bot-${Date.now()}`,
      sender: 'bot',
      text: replyText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      actionPreview: preview
    };

    setMessages(prev => [...prev, botMsg]);
  };

  const handleConfirmAction = (preview: BotActionPreview) => {
    onExecuteBotAction(preview);
    const confirmedMsg: Message = {
      id: `bot-conf-${Date.now()}`,
      sender: 'bot',
      text: `ĐÃ XÁC NHẬN! Lệnh điều khiển đã được chuyển đổi thành mã gói tin MQTT và truyền thành công xuống bộ điều khiển ESP32 cho ${preview.targetZoneName}.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages(prev => [...prev, confirmedMsg]);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col h-[650px] max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/70">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30 shadow-lg shadow-emerald-500/10">
              <Bot className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white">Checkbot Điều Khiển Toàn Hệ Thống</h3>
                <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Preview & Confirm
                </span>
              </div>
              <p className="text-xs text-slate-400">Trợ lý tương tác tự nhiên tiếng Việt cho nhà kính thông minh</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Message Stream */}
        <div className="flex-1 p-6 overflow-y-auto space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[85%] p-4 rounded-2xl text-xs leading-relaxed space-y-3 ${
                  msg.sender === 'user'
                    ? 'bg-emerald-600 text-white rounded-br-none shadow-lg shadow-emerald-600/20'
                    : 'bg-slate-950 border border-slate-800 text-slate-200 rounded-bl-none shadow-md'
                }`}
              >
                <div className="whitespace-pre-line font-sans">{msg.text}</div>

                {/* Hardware Action Preview Card */}
                {msg.actionPreview && (
                  <div className="p-3.5 rounded-xl bg-slate-900 border border-emerald-500/40 text-slate-100 space-y-2.5">
                    <div className="flex items-center justify-between text-xs font-bold text-emerald-400">
                      <span className="flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5" /> BẢN XEM TRƯỚC LỆNH ĐIỀU KHIỂN
                      </span>
                      <span className="text-[10px] bg-slate-800 px-2 py-0.5 rounded text-slate-300">
                        Chờ xác nhận
                      </span>
                    </div>

                    <p className="text-xs text-slate-300 bg-slate-950/80 p-2.5 rounded-lg border border-slate-800">
                      {msg.actionPreview.previewMessage}
                    </p>

                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        onClick={() => handleConfirmAction(msg.actionPreview!)}
                        className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-emerald-600/30 transition-all"
                      >
                        <Play className="w-3.5 h-3.5 fill-white" />
                        Xác Nhận Gửi Lệnh Xuống Thiết Bị
                      </button>
                    </div>
                  </div>
                )}

                <div className="text-[10px] text-slate-400 text-right font-mono">
                  {msg.timestamp}
                </div>
              </div>
            </div>
          ))}

          {isProcessing && (
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>Trợ lý AI đang tra cứu dữ liệu cảm biến & tạo phản hồi...</span>
            </div>
          )}
        </div>

        {/* Quick Suggestion Chips */}
        <div className="px-6 py-2 border-t border-slate-800 bg-slate-950/40 flex gap-2 overflow-x-auto">
          {quickPrompts.map((prompt, i) => (
            <button
              key={i}
              onClick={() => handleSendMessage(prompt)}
              className="px-3 py-1 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] whitespace-nowrap border border-slate-700 transition-colors"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/80 flex items-center gap-3">
          <input
            type="text"
            placeholder="Nhập câu hỏi hoặc câu lệnh điều khiển (VD: Tại sao không tưới?)..."
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
            className="flex-1 px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
          />

          <button
            onClick={() => handleSendMessage()}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs flex items-center gap-1.5 shadow-lg shadow-emerald-600/30 transition-all"
          >
            <Send className="w-4 h-4" />
            <span>Gửi</span>
          </button>
        </div>
      </div>
    </div>
  );
};
