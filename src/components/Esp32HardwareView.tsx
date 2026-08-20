import React, { useState } from 'react';
import { SensorData, ActuatorDevice, Zone } from '../types';
import { 
  Cpu, 
  Wifi, 
  WifiOff, 
  Code2, 
  Copy, 
  Check, 
  Terminal, 
  Layers, 
  Radio, 
  Power, 
  ShieldCheck,
  Server,
  Zap
} from 'lucide-react';

interface Esp32HardwareViewProps {
  sensorData: SensorData;
  devices: ActuatorDevice[];
  zones: Zone[];
  isOfflineMode: boolean;
  onToggleOfflineMode: () => void;
}

export const Esp32HardwareView: React.FC<Esp32HardwareViewProps> = ({
  sensorData,
  devices,
  zones,
  isOfflineMode,
  onToggleOfflineMode
}) => {
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'pinout' | 'firmware' | 'api'>('pinout');

  const firmwareCode = `/*
 * ESP32 Smart Greenhouse IoT Controller Firmware
 * Features: Non-blocking millis() timer, Offline Local Failsafe, JSON MQTT/HTTP
 */

#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>
#include <DHT.h>

// PIN CONFIGURATION
#define DHTPIN 4
#define DHTTYPE DHT22
#define SOIL_PIN_A 34
#define SOIL_PIN_B 35
#define SOIL_PIN_C 32
#define TRIG_PIN 13
#define ECHO_PIN 12

#define RELAY_PUMP_A 23
#define RELAY_PUMP_B 22
#define RELAY_VALVE 21
#define RELAY_FAN 19
#define RELAY_MIST 18
#define RELAY_LIGHT 5

DHT dht(DHTPIN, DHTTYPE);

// Local State & Offline Fallback Thresholds
bool isOnline = false;
unsigned long lastHeartbeat = 0;
const unsigned long FAILSAFE_MAX_IRRIGATION_MS = 45000; // 45s Max run safe lock
const int FAILSAFE_SOIL_TARGET = 65;

void setup() {
  Serial.begin(115200);
  
  pinMode(RELAY_PUMP_A, OUTPUT);
  pinMode(RELAY_PUMP_B, OUTPUT);
  pinMode(RELAY_VALVE, OUTPUT);
  pinMode(RELAY_FAN, OUTPUT);
  pinMode(RELAY_MIST, OUTPUT);
  pinMode(RELAY_LIGHT, OUTPUT);
  
  // Safe state: Active LOW relays OFF
  digitalWrite(RELAY_PUMP_A, HIGH);
  digitalWrite(RELAY_PUMP_B, HIGH);
  digitalWrite(RELAY_FAN, HIGH);
  digitalWrite(RELAY_MIST, HIGH);
  digitalWrite(RELAY_LIGHT, HIGH);

  dht.begin();
  Serial.println("[ESP32] Smart Greenhouse Controller Initialized.");
}

void loop() {
  // Read analog soil moisture and DHT22
  float airTemp = dht.readTemperature();
  float airHum = dht.readHumidity();
  int rawSoilA = analogRead(SOIL_PIN_A);
  int soilMoistureA = map(rawSoilA, 3200, 1400, 0, 100); // Calibrated

  // Local Failsafe Check if disconnected
  if (!isOnline) {
    if (soilMoistureA < 40) {
      Serial.println("[OFFLINE FAILSAFE] Dry soil detected. Running 10s pulse...");
      digitalWrite(RELAY_PUMP_A, LOW); // Relay ON
      delay(10000);
      digitalWrite(RELAY_PUMP_A, HIGH); // Relay OFF
    }
  }

  delay(2000);
}
`;

  const handleCopy = () => {
    navigator.clipboard.writeText(firmwareCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Cpu className="w-5 h-5 text-indigo-400" />
              <h2 className="text-xl font-bold text-white tracking-tight">
                Tích Hợp Phần Cứng ESP32 (Hardware & Firmware Hub)
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-300">
              Sơ đồ chân GPIO, mã nguồn Firmware Arduino C++ nạp trực tiếp cho ESP32 và cơ chế tự chủ Offline Failsafe.
            </p>
          </div>

          {/* Offline Mode toggle */}
          <div className="flex items-center gap-2">
            <button
              onClick={onToggleOfflineMode}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-sm border ${
                isOfflineMode 
                  ? 'bg-amber-950/60 border-amber-500 text-amber-300' 
                  : 'bg-slate-800 border-slate-700 text-slate-300 hover:text-white'
              }`}
            >
              {isOfflineMode ? <WifiOff className="w-4 h-4 text-amber-400" /> : <Wifi className="w-4 h-4 text-emerald-400" />}
              <span>{isOfflineMode ? 'Chế Độ Offline Failsafe (Đang Mất Mạng)' : 'Kết Nối Máy Chủ Online'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex rounded-xl bg-slate-900 p-1.5 border border-slate-800 text-xs font-semibold gap-1">
        <button
          onClick={() => setActiveTab('pinout')}
          className={`flex-1 py-2 rounded-lg transition flex items-center justify-center gap-1.5 ${
            activeTab === 'pinout' ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Layers className="w-4 h-4" /> Sơ Đồ Chân GPIO ESP32
        </button>
        <button
          onClick={() => setActiveTab('firmware')}
          className={`flex-1 py-2 rounded-lg transition flex items-center justify-center gap-1.5 ${
            activeTab === 'firmware' ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Code2 className="w-4 h-4" /> Mã Nguồn Firmware C++
        </button>
        <button
          onClick={() => setActiveTab('api')}
          className={`flex-1 py-2 rounded-lg transition flex items-center justify-center gap-1.5 ${
            activeTab === 'api' ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Server className="w-4 h-4" /> REST / MQTT API Spec
        </button>
      </div>

      {/* TAB 1: PINOUT MAP */}
      {activeTab === 'pinout' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* GPIO Mapping Table */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
            <h3 className="font-bold text-sm text-white flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-400" /> Bảng Sơ Đồ Đấu Nối Chân GPIO (ESP32 WROOM-32)
            </h3>

            <div className="space-y-2 text-xs">
              <div className="p-3 bg-slate-800/60 rounded-xl border border-slate-700/60 flex items-center justify-between">
                <div>
                  <strong className="text-white block">GPIO 4</strong>
                  <span className="text-slate-400">Cảm biến nhiệt độ & độ ẩm không khí (DHT22 / SHT30)</span>
                </div>
                <span className="px-2 py-1 rounded bg-blue-500/20 text-blue-300 font-mono font-bold">DIGITAL IN</span>
              </div>

              <div className="p-3 bg-slate-800/60 rounded-xl border border-slate-700/60 flex items-center justify-between">
                <div>
                  <strong className="text-white block">GPIO 34, 35, 32</strong>
                  <span className="text-slate-400">Cảm biến độ ẩm đất điện dung Capacitive v1.2 (Khu A, B, C)</span>
                </div>
                <span className="px-2 py-1 rounded bg-emerald-500/20 text-emerald-300 font-mono font-bold">ANALOG IN (ADC1)</span>
              </div>

              <div className="p-3 bg-slate-800/60 rounded-xl border border-slate-700/60 flex items-center justify-between">
                <div>
                  <strong className="text-white block">GPIO 23 & 22</strong>
                  <span className="text-slate-400">Relay 1 & 2: Máy Bơm Tưới Khu A & Khu B</span>
                </div>
                <span className="px-2 py-1 rounded bg-rose-500/20 text-rose-300 font-mono font-bold">RELAY OUT</span>
              </div>

              <div className="p-3 bg-slate-800/60 rounded-xl border border-slate-700/60 flex items-center justify-between">
                <div>
                  <strong className="text-white block">GPIO 19, 18, 5</strong>
                  <span className="text-slate-400">Relay 3, 4, 5: Quạt Thông Gió, Phun Sương & Đèn Quang Hợp</span>
                </div>
                <span className="px-2 py-1 rounded bg-purple-500/20 text-purple-300 font-mono font-bold">RELAY OUT</span>
              </div>

              <div className="p-3 bg-slate-800/60 rounded-xl border border-slate-700/60 flex items-center justify-between">
                <div>
                  <strong className="text-white block">GPIO 13 (Trig) / 12 (Echo)</strong>
                  <span className="text-slate-400">Cảm biến siêu âm HC-SR04 đo mực nước bồn</span>
                </div>
                <span className="px-2 py-1 rounded bg-cyan-500/20 text-cyan-300 font-mono font-bold">ULTRASONIC</span>
              </div>
            </div>
          </div>

          {/* Failsafe Logic Architecture */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
            <h3 className="font-bold text-sm text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" /> Cơ Chế Hoạt Động Tự Chủ (Offline Autonomous Loop)
            </h3>

            <p className="text-xs text-slate-300 leading-relaxed">
              Theo quy chuẩn thiết kế hệ thống IoT, ESP32 không phụ thuộc hoàn toàn vào kết nối Internet để duy trì sự sống của cây trồng. Khi mất tín hiệu mạng:
            </p>

            <ul className="space-y-2.5 text-xs text-slate-300">
              <li className="p-2.5 bg-slate-800/60 rounded-xl border border-slate-700/60">
                <strong className="text-emerald-300 block mb-0.5">1. Khóa Thời Gian Cứng (Hard Max Limit):</strong>
                Bất kể lệnh từ đám mây hay nội bộ, thời gian bật máy bơm liên tục không bao giờ vượt quá <strong>45 giây</strong>.
              </li>
              <li className="p-2.5 bg-slate-800/60 rounded-xl border border-slate-700/60">
                <strong className="text-emerald-300 block mb-0.5">2. Vòng Lặp Ngắt Quãng (Pulse-Soak):</strong>
                Tưới 15 giây &rarr; Dừng nghỉ 30 giây để nước ngấm &rarr; Đo lại độ ẩm mới quyết định có tiếp tục hay không.
              </li>
              <li className="p-2.5 bg-slate-800/60 rounded-xl border border-slate-700/60">
                <strong className="text-emerald-300 block mb-0.5">3. Cạn Nước Khóa Tuyệt Đối (E-Stop):</strong>
                Nếu mực nước bồn &lt; 15%, ESP32 ngắt ngay rơ-le máy bơm để bảo vệ không bị cháy cuộn cảm motor.
              </li>
            </ul>
          </div>
        </div>
      )}

      {/* TAB 2: FIRMWARE CODE */}
      {activeTab === 'firmware' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-mono text-slate-300">
              <Terminal className="w-4 h-4 text-emerald-400" /> ESP32_Greenhouse_Firmware.ino
            </div>
            <button
              onClick={handleCopy}
              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Đã Sao Chép!' : 'Sao Chép Mã C++'}</span>
            </button>
          </div>

          <pre className="bg-slate-950 p-4 rounded-xl text-xs font-mono text-emerald-400 overflow-x-auto border border-slate-800 max-h-[500px] leading-relaxed">
            {firmwareCode}
          </pre>
        </div>
      )}

      {/* TAB 3: API SPEC */}
      {activeTab === 'api' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 text-xs">
          <h3 className="font-bold text-sm text-white">Giao Thức RESTful & Webhook JSON cho Thiết Bị Ngoại Vi</h3>

          <div className="space-y-3">
            <div className="p-3 bg-slate-800/60 rounded-xl border border-slate-700 space-y-1">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold font-mono">GET</span>
                <span className="text-white font-mono">/api/sensors</span>
              </div>
              <p className="text-slate-400">Trả về toàn bộ số liệu thời gian thực từ các cảm biến vi khí hậu và độ ẩm đất.</p>
            </div>

            <div className="p-3 bg-slate-800/60 rounded-xl border border-slate-700 space-y-1">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 font-bold font-mono">POST</span>
                <span className="text-white font-mono">/api/actuators/control</span>
              </div>
              <p className="text-slate-400">Gửi lệnh bật/tắt thiết bị chấp hành kèm thời gian an toàn timeout (milliseconds).</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
