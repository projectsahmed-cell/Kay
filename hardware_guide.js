/**
 * ROVER VISION OS v7.0 — Self-Binding Hardware, Wiring & Arduino C++ Firmware Guide
 */
window.HardwareGuide = (function () {
  const ESP32_FIRMWARE_CODE = `#include <WiFi.h>
#include <WebServer.h>

// true = اربط العربية واللاب على هوتسبوت موبايلك (عشان الإنترنت والذكاء الاصطناعي يفضلوا شغالين)
// false = العربية تفتح شبكة واي فاي لوحدها باسم ESP32_Car
const bool USE_HOTSPOT = true;

const char* HOTSPOT_SSID = "اسم_هوتسبوت_موبايلك";
const char* HOTSPOT_PASS = "باسورد_الهوتسبوت";

const char* AP_SSID = "ESP32_Car";
const char* AP_PASS = "12345678";

// أطراف توصيل درايفر المواتير L298N
#define IN1 1   // Left Motor A
#define IN2 2   // Left Motor B
#define IN3 14  // Right Motor A
#define IN4 21  // Right Motor B

WebServer server(80);
const unsigned long STOP_TIMEOUT_MS = 350;
unsigned long lastCmdTime = 0;
bool isMoving = false;

void drive(int a, int b, int c, int d) {
  digitalWrite(IN1, a); digitalWrite(IN2, b);
  digitalWrite(IN3, c); digitalWrite(IN4, d);
}
void stopMotors() { drive(LOW, LOW, LOW, LOW); isMoving = false; }
void forward()    { drive(HIGH, LOW, HIGH, LOW); isMoving = true; }
void backward()   { drive(LOW, HIGH, LOW, HIGH); isMoving = true; }
void turnLeft()   { drive(LOW, HIGH, HIGH, LOW); isMoving = true; }
void turnRight()  { drive(HIGH, LOW, LOW, HIGH); isMoving = true; }

void sendCors() {
  server.sendHeader("Access-Control-Allow-Origin", "*");
  server.sendHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  server.sendHeader("Access-Control-Allow-Headers", "*");
}

void handleMove() {
  sendCors();
  String dir = server.arg("dir");
  lastCmdTime = millis();
  if      (dir == "F") forward();
  else if (dir == "B") backward();
  else if (dir == "L") turnLeft();
  else if (dir == "R") turnRight();
  else                 stopMotors();
  server.send(200, "text/plain", "OK");
}

void setup() {
  Serial.begin(115200);
  pinMode(IN1, OUTPUT); pinMode(IN2, OUTPUT);
  pinMode(IN3, OUTPUT); pinMode(IN4, OUTPUT);
  stopMotors();

  if (USE_HOTSPOT) {
    WiFi.mode(WIFI_STA);
    WiFi.begin(HOTSPOT_SSID, HOTSPOT_PASS);
    int tries = 0;
    while (WiFi.status() != WL_CONNECTED && tries < 30) { delay(400); tries++; }
    if (WiFi.status() == WL_CONNECTED) {
      Serial.print("Car IP (ضعه في الموقع): http://");
      Serial.println(WiFi.localIP());
    } else {
      WiFi.mode(WIFI_AP); WiFi.softAP(AP_SSID, AP_PASS);
      Serial.print("AP IP: http://"); Serial.println(WiFi.softAPIP());
    }
  } else {
    WiFi.mode(WIFI_AP); WiFi.softAP(AP_SSID, AP_PASS);
    Serial.print("AP IP: http://"); Serial.println(WiFi.softAPIP());
  }

  server.on("/move", HTTP_GET, handleMove);
  server.on("/move", HTTP_OPTIONS, []() { sendCors(); server.send(204); });
  server.begin();
}

void loop() {
  server.handleClient();
  if (isMoving && (millis() - lastCmdTime > STOP_TIMEOUT_MS)) stopMotors();
  delay(5);
}`;

  let toastCb = null;

  function openModal() {
    const modal = document.getElementById('hardwareGuideModal');
    const body = document.getElementById('hardwareGuideBody');
    if (!modal || !body) return;
    renderGuideContent(body, toastCb);
    modal.classList.remove('hidden');
  }

  function closeModal() {
    document.getElementById('hardwareGuideModal')?.classList.add('hidden');
  }

  function init(onToast) {
    toastCb = onToast;
    document.getElementById('openGuideBtn')?.addEventListener('click', openModal);
    document.getElementById('closeGuideBtn')?.addEventListener('click', closeModal);
    const modal = document.getElementById('hardwareGuideModal');
    modal?.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
  }

  function renderGuideContent(bodyEl, onToast) {
    if (!bodyEl) return;
    bodyEl.innerHTML = `
      <div class="guide-banner ar-text">
        <strong>معلومة سريعة:</strong> أزرار القيادة في الموقع تشتغل بصرياً للتجربة حتى بدون توصيل العربية، لكن عشان <strong>تحرك العربية الحقيقية</strong> لازم تحرق كود الـ C++ على بوردة <strong>ESP32-S3</strong> مرة واحدة وتشغلها على نفس الشبكة.
      </div>

      <div class="guide-steps">
        <div class="guide-step ar-text">
          <div class="step-num mono">01</div>
          <div>
            <h4>توصيل أطراف الهاردوير (ESP32-S3 + L298N)</h4>
            <p>وصّل درايفر المواتير <code>L298N</code> بأطراف البوردة كالتالي، ولا تنسَ توحيد الأرضي (<code>GND</code>) بين البطارية والـ ESP32:</p>
            <div class="pin-chips mono">
              <span>IN1 → GPIO 1</span>
              <span>IN2 → GPIO 2</span>
              <span>IN3 → GPIO 14</span>
              <span>IN4 → GPIO 21</span>
            </div>
          </div>
        </div>

        <div class="guide-step ar-text">
          <div class="step-num mono">02</div>
          <div>
            <h4>حرق كود الـ C++ على البوردة (Arduino IDE)</h4>
            <p>كود الـ C++ <strong>لا يُرفع على GitHub</strong>؛ بل يُحرق على البوردة عبر برنامج <strong>Arduino IDE</strong> على اللاب توب:</p>
            <ol class="guide-ol">
              <li>انسخ كود الـ C++ بالأسفل والصقه في ملف جديد داخل <strong>Arduino IDE</strong>.</li>
              <li>عدّل سطري <code>HOTSPOT_SSID</code> و <code>HOTSPOT_PASS</code> باسم وباسورد هوتسبوت موبايلك.</li>
              <li>وصّل بوردة الـ ESP32-S3 بكابل USB في اللاب، ومن قائمة <code>Tools → Board</code> اختر <strong>ESP32S3 Dev Module</strong> واختر الـ Port.</li>
              <li>اضغط زر <strong>Upload (→)</strong> لحرق الكود على البوردة.</li>
            </ol>
          </div>
        </div>

        <div class="guide-step ar-text">
          <div class="step-num mono">03</div>
          <div>
            <h4>ربط الشبكة ومعرفة الـ IP (بدون قطع الإنترنت)</h4>
            <p>افتح الـ <strong>Serial Monitor</strong> في Arduino IDE (سرعة <code>115200</code>)، ستجد البوردة طبعت عنوان مثل <code>http://192.168.43.120</code>. انسخه واكتبه في خانة الـ IP في كارت القيادة بالموقع، واشبك اللاب/الموبايل على نفس الهوتسبوت.</p>
          </div>
        </div>

        <div class="guide-step ar-text">
          <div class="step-num mono">04</div>
          <div>
            <h4>خطوة مهمة جداً للمتصفح (HTTPS → HTTP)</h4>
            <p>لأن الموقع مرفوع على GitHub Pages (<code>https</code>) والعربية على الشبكة المحلية (<code>http</code>)، اضغط على أيقونة الإعدادات جنب رابط الموقع ← <strong>Site Settings</strong> ← عند <strong>Insecure content</strong> اختر <strong>Allow</strong>، ثم اضغط <strong>Test Link</strong> وانطلق!</p>
          </div>
        </div>
      </div>

      <div class="firmware-box">
        <div class="firmware-head">
          <span class="mono">esp32_s3_rover_firmware.ino (C++)</span>
          <button class="btn primary small" id="copyFirmwareBtn">
            <span class="ar-inline">نسخ كود الـ C++ كاملاً</span>
          </button>
        </div>
        <pre class="firmware-code mono"><code>${ESP32_FIRMWARE_CODE.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code></pre>
      </div>
    `;

    bodyEl.querySelector('#copyFirmwareBtn')?.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(ESP32_FIRMWARE_CODE);
        onToast?.('تم نسخ كود الـ C++ بنجاح! الصقه في Arduino IDE');
      } catch {
        onToast?.('حدد الكود وانسخه يدوياً');
      }
    });
  }

  return { init, openModal, closeModal, renderGuideContent };
})();
