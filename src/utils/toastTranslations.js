/**
 * قاموس ومعالج ترجمة رسائل التنبيهات (Toast Notifications)
 * يضمن ظهور التنبيهات باللغة الإنجليزية عندما تكون لغة الموقع English
 * سواء كانت الرسالة قادمة من سيرفر لارافيل أو من الواجهة الأمامية.
 */

export const TOAST_TRANSLATIONS = {
  // 🛒 السلة والشراء
  "تمت إضافة المنتج إلى السلة بنجاح!": "Item added to cart successfully!",
  "تمت إضافة المنتج إلى السلة بنجاح": "Item added to cart successfully!",
  "تمت الإضافة بنجاح": "Added successfully!",
  "يرجى تسجيل الدخول أولاً لتتمكن من إضافة المنتجات إلى سلة مشترياتك!": "Please sign in first to add products to your cart!",
  "يرجى تسجيل الدخول أولاً": "Please sign in first",
  "تم حذف المنتج من السلة بنجاح!": "Item removed from cart!",
  "تم حذف المنتج بنجاح": "Item deleted successfully!",
  "تم إفراغ السلة بالكامل بنجاح!": "Cart emptied successfully!",
  "تعذر تفريغ السلة": "Could not empty cart",
  "تعذر حذف المنتج": "Could not remove item",
  "فشل تحديث الكمية": "Failed to update quantity",

  // 🔐 المصادقة والحسابات
  "بيانات الدخول غير صحيحة، يرجى المحاولة ثانية": "Invalid credentials, please try again",
  "بيانات الدخول غير صحيحة، يرجى التحقق من البريد وكلمة المرور": "Invalid email or password, please try again",
  "بيانات الاعتماد غير صالحة": "Invalid credentials",
  "كلمة المرور يجب أن تكون 8 أحرف أو أكثر للحفاظ على أمان حسابك.": "Password must be at least 8 characters.",
  "كلمات المرور غير متطابقة": "Passwords do not match",
  "حدث خطأ أثناء إنشاء الحساب، قد يكون البريد الإلكتروني مسجلاً مسبقاً": "Error creating account, email might already be registered",
  "حدث خطأ أثناء إنشاء الحساب، قد يكون البريد مسجلاً مسبقاً": "Error creating account, email might already be registered",
  "تم تسجيل الخروج بنجاح": "Signed out successfully",
  "يرجى التواصل مع خدمة العملاء لاستعادة كلمة المرور.": "Please contact customer support to reset password.",
  "تم تحديث بياناتك الشخصية بنجاح!": "Profile updated successfully!",
  "فشل تحديث البيانات": "Failed to update profile",
  "كلمة المرور الجديدة يجب أن تكون 8 أحرف على الأقل.": "New password must be at least 8 characters.",
  "كلمة المرور الجديدة وتأكيدها غير متطابقين.": "New password confirmation does not match.",
  "تم تحديث كلمة المرور بنجاح!": "Password changed successfully!",
  "فشل تغيير كلمة المرور، يرجى التأكد من كلمة المرور الحالية": "Failed to change password, please verify current password",
  "البريد الإلكتروني مستخدم بالفعل": "Email address is already in use",

  // 📁 إدارة الأقسام (Categories)
  "يرجى كتابة اسم القسم!": "Please provide category name!",
  "تم تحديث القسم بنجاح!": "Category updated successfully!",
  "تم تعديل القسم بنجاح": "Category updated successfully!",
  "تم حفظ القسم الجديد بنجاح!": "Category created successfully!",
  "تم إضافة القسم بنجاح": "Category created successfully!",
  "تم حذف القسم بنجاح!": "Category deleted successfully!",
  "تم حذف القسم بنجاح": "Category deleted successfully!",
  "فشل حذف القسم": "Failed to delete category",
  "حدث خطأ أثناء الحفظ": "Failed to save category",

  // 📦 إدارة المنتجات (Products)
  "يرجى تعبئة الحقول المطلوبة!": "Please fill in all required fields!",
  "يرجى تحديد صورة للمنتج!": "Please select a product image!",
  "تم تحديث المنتج بنجاح!": "Product updated successfully!",
  "تم تعديل المنتج بنجاح": "Product updated successfully!",
  "تمت إضافة المنتج بنجاح!": "Product created successfully!",
  "تم إضافة المنتج بنجاح": "Product created successfully!",
  "تم حذف المنتج بنجاح!": "Product deleted successfully!",
  "فشل حفظ المنتج": "Failed to save product",
  "فشل حذف المنتج": "Failed to delete product",

  // 👥 المستخدمين والإدارة
  "لا يمكن تغيير صلاحية المدير العام المطلقة!": "Super Admin permissions cannot be modified!",
  "تم تحديث صلاحية المستخدم بنجاح!": "User permissions updated successfully!",
  "حدث خطأ أثناء تحديث الصلاحية": "Failed to update user permissions",
  "سيتم تفعيل نافذة رفع وثيقة جديدة للباك إند!": "Document upload dialog enabled!",
  "Unauthenticated.": "Please sign in to proceed",
};

/**
 * ترجمة رسالة التوست إلى الإنجليزية إذا كانت لغة المستخدم الحالية English
 */
export function translateToastMessage(message, lang = "ar") {
  if (!message) return "";

  // إذا كانت الرسالة عبارة عن كائن { ar, en }
  if (typeof message === "object") {
    return message[lang] || message.en || message.ar || "";
  }

  if (typeof message !== "string") return String(message);

  if (lang !== "en") return message;

  const trimmed = message.trim();

  // 1. فحص المطابقة المباشرة في القاموس
  if (TOAST_TRANSLATIONS[trimmed]) {
    return TOAST_TRANSLATIONS[trimmed];
  }

  // 2. معالجة الرسائل الديناميكية مثل الترحيب بالاسم:
  // "مرحباً بك مجدداً، أسامة! 👋" -> "Welcome back, أسامة! 👋"
  if (trimmed.startsWith("مرحباً بك مجدداً،")) {
    const name = trimmed.replace("مرحباً بك مجدداً،", "").replace("! 👋", "").trim();
    return `Welcome back, ${name}! 👋`;
  }

  // "تم إنشاء حسابك بنجاح! أهلاً بك في ZAIN، أحمد 🎉" -> "Account created! Welcome to ZAIN, أحمد 🎉"
  if (trimmed.includes("تم إنشاء حسابك بنجاح!")) {
    const parts = trimmed.split("،");
    const name = parts.length > 1 ? parts[1].replace("🎉", "").trim() : "";
    return `Account created! Welcome to ZAIN${name ? `, ${name}` : ""} 🎉`;
  }

  // "عذراً، أقصى كمية متوفرة في المخزون هي: 5" -> "Maximum available stock is: 5"
  if (trimmed.includes("أقصى كمية متوفرة")) {
    const match = trimmed.match(/\d+/);
    return `Maximum available stock is: ${match ? match[0] : ""}`;
  }

  // "جاري بدء تنزيل الوثيقة..." -> "Starting document download..."
  if (trimmed.startsWith("جاري بدء تنزيل")) {
    return "Starting document download...";
  }

  // "تم تحديث دور المستخدم إلى ..." -> "User role updated successfully!"
  if (trimmed.includes("تم تحديث دور") || trimmed.includes("صلاحية")) {
    return "User role updated successfully!";
  }

  // فحص الكلمات المفتاحية الشائعة للأخطاء والنجاح
  if (trimmed.includes("تم بنجاح") || trimmed.includes("بنجاح")) {
    return "Operation completed successfully!";
  }
  if (trimmed.includes("غير مصرح") || trimmed.includes("تسجيل الدخول أولاً")) {
    return "Please sign in to continue";
  }
  if (trimmed.includes("فشل") || trimmed.includes("خطأ")) {
    return "An error occurred, please try again";
  }

  return message;
}
