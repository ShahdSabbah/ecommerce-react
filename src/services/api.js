import axios from "axios";

/**
 *  العميل المركزي لطلبات الـ API (Axios Instance)
 * --------------------------------------------------
 * 1. العنوان الأساسي: http://127.0.0.1:8000/api
 *    فلن نضطر لكتابة الرابط الطويل في كل صفحة مجدداً!
 * 2. الترويسات الافتراضية: قبول JSON واللغة العربية افتراضياً.
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api",
  headers: {
    Accept: "application/json",
    "Accept-Language": "ar",
  },
  timeout: 10000, // مهلة 10 ثوانٍ كحد أقصى قبل اعتبار الطلب متأخراً
});

/**
 * 🛡️ 1. معترض الطلبات الصادرة (Request Interceptor)
 * وظيفته: قبل أن يغادر أي طلب متصفحكِ، يفحص الخزنة (localStorage)
 * فإذا وجد توكن الدخول (Bearer Token)، يلصقه تلقائياً في الترويسة!
 */
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("auth_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    const currentLang = typeof window !== "undefined" ? localStorage.getItem("zain_lang") || "ar" : "ar";
    config.headers["Accept-Language"] = currentLang;
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

/**
 * 🚨 2. معترض الاستجابات الواردة (Response Interceptor)
 * وظيفته: مراقبة الردود القادمة من لارافيل:
 * - إذا كانت سليمة تمر بنعومة.
 * - إذا أرجع السيرفر كود 401 (توكن منتهي أو غير صالح)، ينظف الخزنة تلقائياً.
 */
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response && error.response.status === 401) {
      // تنظيف البيانات المنتهية
      localStorage.removeItem("auth_token");
      localStorage.removeItem("user_profile");
      localStorage.removeItem("cart_count");
    }
    return Promise.reject(error);
  }
);

export default api;
