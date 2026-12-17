// HTTP client for the local QR Studio backend.

const ERROR_TRANSLATIONS = [
  ["Contact name cannot be empty.", "يرجى إدخال الاسم الكامل."],
  ["WiFi SSID cannot be empty.", "يرجى إدخال اسم الشبكة (SSID)."],
  ["Text content cannot be empty.", "يرجى إدخال النص المطلوب."],
  ["Custom logo mode requires an uploaded image.", "يرجى رفع صورة الشعار أولاً."],
  ["URL must start with http:// or https://", "يرجى إدخال رابط صحيح يبدأ بـ https:// أو http://."],
  ["URL cannot be empty", "يرجى إدخال الرابط المطلوب."],
  ["Invalid email address", "يرجى إدخال بريد إلكتروني صحيح."],
  ["Logo must be a valid PNG, JPEG, or WebP image.", "يجب أن تكون صورة الشعار بصيغة PNG أو JPEG أو WebP."],
  ["Uploaded logo must be between", "يجب ألا يتجاوز حجم صورة الشعار 2 ميغابايت."],
  ["Uploaded logo image is invalid", "تعذر قراءة صورة الشعار أو أن أبعادها كبيرة جداً."],
  ["Payload is too large", "البيانات طويلة جداً لإنشاء رمز QR."],
  ["cannot exceed", "النص المدخل أطول من الحد المسموح به."],
];

function localizeError(raw) {
  for (const [prefix, arabic] of ERROR_TRANSLATIONS) {
    if (raw.includes(prefix)) {
      return arabic;
    }
  }
  return "تعذر إنشاء رمز QR. تحقق من البيانات المدخلة.";
}

export async function fetchConfig() {
  const response = await fetch("/api/config", { method: "GET" });
  if (!response.ok) {
    throw new Error("تعذر تحميل إعدادات الخادم.");
  }
  return response.json();
}

export async function requestQrPng(payload) {
  const response = await fetch("/api/qr", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    let message = "تعذر إنشاء رمز QR.";
    try {
      const errBody = await response.json();
      if (errBody && typeof errBody.error === "string") {
        message = localizeError(errBody.error);
      }
    } catch {
      // Keep the generic fallback message when error body is not JSON.
    }
    throw new Error(message);
  }

  const blob = await response.blob();
  const filename = response.headers.get("X-QR-Filename") || "qr_code.png";
  const dimensions = response.headers.get("X-QR-Dimensions") || "";
  return { blob, filename, dimensions };
}
