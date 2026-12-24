# 🛍️ ZAIN Store | متجر زَيْن

<div align="center">

![React](https://img.shields.io/badge/React-19.3-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8.3-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-4.3-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![React Router](https://img.shields.io/badge/React_Router-7.18-CA4245?style=for-the-badge&logo=react-router&logoColor=white)
![Axios](https://img.shields.io/badge/Axios-1.21-5A29E4?style=for-the-badge&logo=axios&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-emerald?style=for-the-badge)

**منصة تجارة إلكترونية عصرية متكاملة مبنية باستخدام React 19 و Tailwind CSS v4، تتميز بتصميم Nixtio الفاخر، ودعم كامل للغتين (العربية والإنجليزية)، ونظام لوحة تحكم إدارية متقدمة مع تحكم كامل بالصلاحيات للسوبر أدمن.**

**A modern, full-featured E-Commerce web application built with React 19 and Tailwind CSS v4, featuring a luxury Nixtio aesthetic, full bilingual localization (AR/EN), and an advanced Admin & Super Admin RBAC dashboard.**

🔗 **الواجهة الخلفية المتوافقة (Backend API Repository):** [ShahdSabbah/ecommerce_store](https://github.com/ShahdSabbah/ecommerce_store)

**v1 (React + Vite SPA):** For the upgraded server-first version built with Next.js 16 App Router (SSR, ISR, HttpOnly Cookies, Server Actions & SEO), see [ShahdSabbah/ecommerce-nextjs](https://github.com/ShahdSabbah/ecommerce-nextjs).

</div>

---

## ✨ المميزات الرئيسية | Key Features

### 🌐 ثنائي اللغة والاتجاه بالكامل (Bilingual & Full RTL/LTR)
- تبديل فوري وديناميكي بين **العربية (RTL)** و **الإنجليزية (LTR)** دون الحاجة لإعادة تحميل الصفحة.
- نظام ترجمة ذكي وشامل يغطي نصوص المتجر، أسماء وتصنيفات الأقسام، شريط البحث، والرسائل التنبيهية المنبثقة (Toast Notifications).

### 🌓 محرك الوضع الليلي والنهاري بدون وميض (Zero-Flicker Anti-FOUC Dark Mode)
- معالجة جذرية لمشكلة الوميض الأبيض (Flash of Unstyled Content) عند إعادة تحميل الصفحة (`Reload`) عبر كود تنفيذي استباقي في رأس الصفحة.
- لوحة ألوان فاخرة مستوحاة من فلسفة Nixtio تجمع بين الأسود الحالك (Obsidian Dark) والبلاتيني المطفي (Matte Platinum) بدلاً من الأبيض الناصع لتجربة بصرية مريحة وممتعة للعين.

### 🪄 نظام السكرول بار فائق النحافة (Ultra-Sleek Glass Scrollbars)
- استبدال أشرطة التمرير التقليدية للويندوز بأشرطة تمرير كبسولية زجاجية رفيعة وشبه شفافة تتناغم مع خلفية المتجر في الوضعين الليلي والنهاري دون حجب النصوص والأسعار.

### 🛒 تجربة تسوق راقية ومتكاملة (Storefront Experience)
- **كتالوج المنتجات**: عرض شبكي متجاوب للمنتجات مع بحث لحظي ذكي، وفلترة سريعة بالأقسام ونطاق الأسعار.
- **تفاصيل المنتج**: استعراض دقيق للمواصفات، فحص فوري للمخزون، واختيار مرن للكميات.
- **سلة المشتريات الفورية (Cart)**: إضافة وتعديل وحذف المنتجات مع حساب لحظي للإجمالي وتزامن سحابي عبر الـ API.
- **إتمام الطلب (Checkout)**: واجهة دفع وطلب سلسلة مع ملخص مالي مفصل ومؤشرات الشحن المجاني وحساب الضريبة.

### 👑 لوحة تحكم إدارية متطورة بنظام صلاحيات دقيق (Super Admin & Admin Panel)
- **إدارة المستخدمين والصلاحيات (Users & Roles Management)**:
  - صلاحية حصرية للسوبر أدمن (`Super Admin`) لإضافة مستخدمين جدد للنظام.
  - تعيين وتعديل الأدوار الرئيسية: مدير عام (`super-admin`)، مسؤول (`admin`)، مدير تصنيفات (`category-manager`)، وعميل (`customer`).
  - تخصيص مباشر للصلاحيات الدقيقة (`manage-products`، `delete-products`، `view-orders`، `manage-users`، `manage-categories`) المرتبطة بحزمة Spatie Permission في الباك إند.
  - حماية حساب المدير العام الرئيسي من التعديل أو الحذف بالخطأ.
- **إدارة المنتجات والأقسام**: عمليات متكاملة (CRUD) لإضافة وتعديل وحذف المنتجات والتصنيفات وربط الصور.
- **متابعة وإدارة الطلبات**: استعراض كافة طلبات المتجر مع تفاصيل العميل، الفواتير التفصيلية، وتحديث الحالات (`pending`, `processing`, `completed`, `cancelled`).
- **المؤشرات والإحصائيات الحية (Live KPIs)**: لوحة إحصائيات تقيس المبيعات الفعلية، عدد الطلبات، المنتجات، والعملاء المسجلين مباشرة من قاعدة البيانات.

### 🔐 الأمان وإدارة الجلسات (Authentication & Security)
- نافذة منبثقة تفاعلية لتسجيل الدخول وإنشاء الحساب (`LoginModal`) يمكن استدعاؤها من أي مكان بالمتجر.
- حماية متقدمة للمسارات (`ProtectedRoute`) تفصل بين صلاحيات العملاء والمسؤولين والمدير العام.
- معترضات Axios المركزية (`Interceptors`) لحقن توكن المصادقة تلقائياً ومعالجة انتهاء صلاحية الجلسة (401).

---

## 🛠️ التقنيات المستخدمة | Tech Stack

| المجال | التقنية | الاستخدام |
|---|---|---|
| **واجهة المستخدم** | [React 19](https://react.dev/) | بناء الواجهات التفاعلية والمكونات الحديثة |
| **التنسيق والتصميم** | [Tailwind CSS v4](https://tailwindcss.com/) | نظام التصميم الحديث والفئات المساعدة |
| **التوجيه والمسارات** | [React Router v7](https://reactrouter.com/) | إدارة مسارات التطبيق وحماية الصفحات الإدارية |
| **أداة البناء** | [Vite 8](https://vite.dev/) | بيئة التطوير فائقة السرعة مع محرك Rolldown |
| **الاتصال بالخادم** | [Axios](https://axios-http.com/) | إرسال الطلبات إلى الـ RESTful API ومعالجة الاستجابات |
| **إدارة الحالة** | React Context API | إدارة مركزية لحالات (المستخدم، الثيم، اللغة، التنبيهات) |
| **فحص الكود** | [Oxlint](https://oxc.rs/) | فحص جودة ومعايير الكود المصدري |

---

## 📁 هيكلية المشروع | Project Structure

```text
ecommerce-react/
├── public/                # الأيقونات والأصول العامة
├── src/
│   ├── assets/            # الشعارات والأيقونات والوسائط
│   ├── components/        # المكونات المشتركة (Navbar, Footer, ProductCard, إلخ)
│   │   └── admin/         # مكونات لوحة التحكم (AdminSidebar, AdminNavbar)
│   ├── context/           # مزودات الحالة (AuthContext, ThemeContext, LanguageContext, ToastContext)
│   ├── pages/             # صفحات المتجر (StorePage, CartPage, CheckoutPage, ProfilePage, NotFoundPage)
│   │   └── admin/         # صفحات الإدارة (AdminDashboard, ProductsManager, CategoriesManager, OrdersManager, UsersManager, DocumentsManager)
│   ├── services/          # عميل Axios وإعدادات الاتصال بالـ Backend API
│   ├── translations/      # قواميس النصوص للغتين العربية والإنجليزية
│   ├── utils/             # دوال مساعدة لترجمة الأقسام، العملات، والتنبيهات
│   ├── App.jsx            # موجه التطبيق الرئيسي وتحديد المسارات والحماية
│   ├── index.css          # إعدادات Tailwind v4 والسكرول بار المخصص
│   └── main.jsx           # نقطة الانطلاق الرئيسية
├── .env.example           # نموذج متغيرات البيئة
├── .gitattributes         # توحيد نهايات الأسطر عبر الأنظمة
├── .gitignore             # الملفات المستثناة من التتبع
├── package.json           # الحزم والاعتماديات ومكتبات التشغيل
└── vite.config.js         # إعدادات Vite وتحسين تجزئة الحزم للإنتاج
```

---

## 🚀 التثبيت والتشغيل المحلي | Getting Started

### 1. استنساخ المستودع (Clone Repository)
```bash
git clone https://github.com/ShahdSabbah/ecommerce-react.git
cd ecommerce-react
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
*(تأكد من تشغيل سيرفر الـ Laravel Backend على المنفذ `8000`)*.

### 4. تشغيل سيرفر التطوير (Run Development Server)
```bash
npm run dev
```
افتح المتصفح وتوجه إلى: `http://localhost:5173`

### 5. بناء المشروع للإنتاج (Production Build)
```bash
npm run build
```
سيتم إنشاء ملفات الإنتاج المحسنة داخل مجلد `dist/` مع تجزئة ذكية لملفات JavaScript و CSS لسرعة تحميل استثنائية.

---

## 🔗 مستودع الواجهة الخلفية | Related Backend

هذا التطبيق مبني ليتصل مع خادم واجهة خلفية مبني باستخدام **Laravel 10 / 12** يوفر مصادقة Sanctum، إدارة الصلاحيات Spatie، ونظام حماية الملفات الخاصة:
- المستودع: [https://github.com/ShahdSabbah/ecommerce_store](https://github.com/ShahdSabbah/ecommerce_store)

---

## 👩‍💻 المطور | Author

* **شهد الصباح (Shahd Sabbah)**
* GitHub: [@ShahdSabbah](https://github.com/ShahdSabbah)

---

<div align="center">
  صنع بكل ❤️ لتقديم تجربة تسوق إلكترونية وإدارية استثنائية.
</div>
