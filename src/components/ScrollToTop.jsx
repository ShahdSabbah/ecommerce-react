import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/**
 * 🚀 مكوّن التمرير التلقائي لأعلى الصفحة (ScrollToTop)
 * وظيفته إعادة رفع الشاشة لأعلى كلما تغير المسار أو معلمات الرابط
 * لضمان رؤية النتائج مباشرة عند النقر على أي رابط من الفوتر!
 */
export default function ScrollToTop() {
  const { pathname, search } = useLocation();

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "smooth",
    });
  }, [pathname, search]);

  return null;
}
