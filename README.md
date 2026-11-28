# 🛍️ ZAIN Store | متجر زَيْن

<div align="center">

![React](https://img.shields.io/badge/React-19.3-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8.3-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-4.3-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![React Router](https://img.shields.io/badge/React_Router-7.18-CA4245?style=for-the-badge&logo=react-router&logoColor=white)
![Axios](https://img.shields.io/badge/Axios-1.21-5A29E4?style=for-the-badge&logo=axios&logoColor=white)

**منصة تجارة إلكترونية عصرية متكاملة مبنية باستخدام React 19 و Tailwind CSS v4 مع لوحة تحكم إدارية ودعم كامل للغتين والوضع الليلي.**

**A modern, full-featured E-Commerce web application built with React 19 and Tailwind CSS v4, featuring an intuitive admin dashboard, bilingual localization (AR/EN), and Dark/Light themes.**

</div>

---

## ✨ المميزات الرئيسية | Key Features

### 🌐 ثنائي اللغة والاتجاه (Bilingual & RTL/LTR)
- تبديل فوري وسلس بين **العربية (RTL)** و **الإنجليزية (LTR)** بدون إعادة تحميل الصفحة.
- دعم ترجمة ديناميكي يشمل عناصر المتجر، الرسائل التنبيهية (Toasts)، وحالات الطلبات والأقسام.

### 🌓 الوضع الليلي والنهاري (Dark & Light Mode)
- تجربة بصرية مريحة مع تبديل سريع بين النمط الداكن والفاتح، متوافق مع كافة صفحات المتجر ولوحة الإدارة.
- حفظ تفضيلات المستخدم تلقائياً في التخزين المحلي (`localStorage`).

### 🛒 تجربة تسوق متكاملة (Storefront Experience)
- **كتالوج المنتجات**: تصفح ذكي للمنتجات مع بحث فوري وفلترة حسب الأقسام ونطاق الأسعار.
- **تفاصيل المنتج**: عرض المواصفات، المخزون، اختيار الكميات، وتأثيرات بصرية راقية.
- **سلة المشتريات التفاعلية**: تحديث الكميات وحساب الإجمالي فوري وتزامن محلي وسحابي.
- **إتمام الطلب (Checkout)**: نموذج طلب سلس مع التحقق من صحة المدخلات.

### 🛡️ لوحة تحكم إدارية متقدمة (Admin Dashboard)
- **نظرة عامة (Overview)**: إحصائيات حية للمبيعات، إجمالي الطلبات، والمنتجات.
- **إدارة المنتجات (Products Manager)**: إضافة وتعديل وحذف المنتجات ورفع الصور.
- **إدارة الأقسام (Categories Manager)**: تنظيم أقسام المتجر وتصنيفاتها.
- **إدارة الطلبات (Orders Manager)**: متابعة وتحديث حالات الطلبات وتفاصيل المشترين.
- **إدارة المستخدمين (Users Manager)**: استعراض صلاحيات العملاء والمسؤولين.

### 🔐 الأمان وإدارة الجلسات (Authentication & Security)
- تسجيل دخول وإنشاء حساب بنوافذ منبثقة تفاعلية (`LoginModal`) وصفحات مخصصة.
- معترضات Axios المركزية (`Interceptors`) لإرفاق توكن المصادقة تلقائياً وتنظيف الجلسة عند انتهاء الصلاحية (401).
- حماية المسارات (`ProtectedRoute`) لمنع غير المصرح لهم من دخول لوحة التحكم.

---

## 🛠️ التقنيات المستخدمة | Tech Stack

| المجال | التقنية |
|---|---|
| **واجهة المستخدم** | [React 19](https://react.dev/) + JSX |
| **التنسيق والتصميم** | [Tailwind CSS v4](https://tailwindcss.com/) |
| **التوجيه والمسارات** | [React Router v7](https://reactrouter.com/) |
| **أداة البناء** | [Vite 8](https://vite.dev/) (مع محرك Rolldown السريع) |
| **الاتصال بالـ API** | [Axios](https://axios-http.com/) |
| **إدارة الحالة** | React Context API (Auth, Theme, Language, Toast) |
| **الفحص وجودة الكود** | [Oxlint](https://oxc.rs/) |

---

## 📁 هيكلية المشروع | Project Structure

```text
ecommerce-react/
├── public/                # الأيقونات والأصول العامة
├── src/
│   ├── assets/            # الصور والرسوم البيانية
│   ├── components/        # المكونات المشتركة (Navbar, Footer, ProductCard, إلخ)
│   │   └── admin/         # مكونات لوحة التحكم (AdminNavbar, AdminSidebar)
│   ├── context/           # مزودات الحالة (Auth, Theme, Language, Toast)
│   ├── pages/             # الصفحات الرئيسية (Store, Cart, Checkout, Auth, Profile)
│   │   └── admin/         # صفحات لوحة الإدارة (Dashboard, Products, Orders, Users)
│   ├── services/          # عميل Axios وإعدادات الاتصال بالـ Backend
│   ├── translations/      # قواميس النصوص للغتين العربية والإنجليزية
│   ├── utils/             # دوال مساعدة لترجمة الأقسام والتنبيهات
│   ├── App.jsx            # موجه التطبيق الرئيسي وتحديد المسارات
│   └── main.jsx           # نقطة الانطلاق الرئيسية
├── .env.example           # نموذج متغيرات البيئة
├── .gitattributes         # توحيد نهايات الأسطر عبر الأنظمة
├── .gitignore             # حجب الملفات الخاصة وغير الضرورية
├── package.json           # الحزم والاعتماديات
└── vite.config.js         # إعدادات Vite وتحسين تجزئة الحزم
```

---

## 🚀 التثبيت والتشغيل | Getting Started

### 1. استنساخ المستودع (Clone Repository)
```bash
git clone https://github.com/ShahdSabbah/ecommerce_react.git
cd ecommerce_react
```

### 2. تثبيت الحزم (Install Dependencies)
```bash
npm install
```

### 3. إعداد متغيرات البيئة (Environment Variables)
قم بنسخ ملف النموذج وإنشاء ملف `.env`:
```bash
cp .env.example .env
```
محتوى الملف الافتراضي:
```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api
```
*(عدّل الرابط ليشير إلى عنوان خادم الـ Backend الخاص بك إذا لزم الأمر).*

### 4. تشغيل سيرفر التطوير (Run Development Server)
```bash
npm run dev
```
افتح المتصفح وتوجه إلى الرابط الموضح في شاشة الـ Terminal (افتراضياً: `http://localhost:5173`).

### 5. بناء المشروع للإنتاج (Production Build)
```bash
npm run build
```
سيتم إنشاء المخرجات المحسنة داخل مجلد `dist/` مع تجزئة ذكية للمكتبات لسرعة تحميل فائقة.

---

## 👩‍💻 المطور | Author

* **شهد الصباح (Shahd Sabbah)**
* GitHub: [@ShahdSabbah](https://github.com/ShahdSabbah)

---

<div align="center">
  صنع بكل ❤️ لدعم تجربة تسوق إلكترونية استثنائية.
</div>
