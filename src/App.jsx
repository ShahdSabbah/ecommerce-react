import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Outlet } from "react-router-dom";
import api from "./services/api";
import { useAuth } from "./context/AuthContext";
import { useToast } from "./context/ToastContext";
import { useLanguage } from "./context/LanguageContext";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";
import ScrollToTop from "./components/ScrollToTop";
import StorePage from "./pages/StorePage";
import CartPage from "./pages/CartPage";
import ProductDetailsPage from "./pages/ProductDetailsPage";
import ProfilePage from "./pages/ProfilePage";
import CheckoutPage from "./pages/CheckoutPage";
import AuthPage from "./pages/AuthPage";
import LoginModal from "./components/LoginModal";

// شاشات وقوالب لوحة التحكم الإدارية (Admin Dashboard)
import AdminLayout from "./pages/admin/AdminLayout";
import DashboardOverview from "./pages/admin/DashboardOverview";
import CategoriesManager from "./pages/admin/CategoriesManager";
import ProductsManager from "./pages/admin/ProductsManager";
import OrdersManager from "./pages/admin/OrdersManager";
import UsersManager from "./pages/admin/UsersManager";
import DocumentsManager from "./pages/admin/DocumentsManager";

function App() {
  // 1. الحالات الذهبية مع تقنية الـ Cache-First (عرض فوري للمنتجات من الكاش بدون انتظار!)
  const [products, setProducts] = useState(() => {
    try {
      const cached = localStorage.getItem("cached_products");
      return cached ? JSON.parse(cached) : [];
    } catch {
      return [];
    }
  });

  const [categories, setCategories] = useState(() => {
    try {
      const cached = localStorage.getItem("cached_categories");
      return cached ? JSON.parse(cached) : [];
    } catch {
      return [];
    }
  });

  // حالات التنقل بين الصفحات والـ Pagination للمنتجات الـ 79
  const [currentPage, setCurrentPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  // إذا كانت المنتجات مخزنة مسبقاً، لا داعي للانتظار وتظهر فوراً في 0 ثانية!
  const [isLoading, setIsLoading] = useState(() => {
    return !localStorage.getItem("cached_products");
  });

  const [error, setError] = useState(null);

  // 2. ذواكر المصادقة والمستخدم (تأتي جاهزة وموحدة من خزان AuthContext بدون تكرار!)
  const {
    user,
    token,
    showLoginModal,
    openLoginModal,
    closeLoginModal,
    logout,
  } = useAuth();

  // 🔔 نظام التنبيهات الحديث (Toast Notifications)
  const { toast } = useToast();

  const [cartCount, setCartCount] = useState(() => {
    return Number(localStorage.getItem("cart_count")) || 0;
  });

  // 3. ذاكرة قائمة المنتجات المفضلة (Wishlist / Likes)
  const [favoriteIds, setFavoriteIds] = useState(() => {
    try {
      const saved = localStorage.getItem("user_favorites");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  function handleToggleFavorite(productId) {
    setFavoriteIds((prev) => {
      let updated;
      if (prev.includes(productId)) {
        updated = prev.filter((id) => id !== productId);
      } else {
        updated = [...prev, productId];
      }
      localStorage.setItem("user_favorites", JSON.stringify(updated));
      return updated;
    });
  }

  // 2. طلب المنتجات والتصنيفات معاً من لارافيل عند فتح الموقع أول مرة []
  useEffect(() => {
    async function fetchData() {
      try {
        setIsLoading(true);
        setError(null);

        // 🚀 إطلاق طلبي المنتجات والأقسام معاً عبر Axios الموحد
        const [productsRes, categoriesRes] = await Promise.all([
          api.get("/products"),
          api.get("/categories"),
        ]);

        // 📦 البيانات مفككة تلقائياً من Axios داخل .data
        const productsJson = productsRes.data;
        const categoriesJson = categoriesRes.data;

        // 💡 حفظ البيانات في الـ States وحفظ نسخة فورية في الكاش للمرات القادمة
        const productsPaginator = productsJson.data || {};
        const freshProducts = productsPaginator.data || [];
        const freshCategories = categoriesJson.data || [];

        setProducts(freshProducts);
        setCategories(freshCategories);
        setCurrentPage(productsPaginator.current_page || 1);
        setLastPage(productsPaginator.last_page || 1);
        setTotalProducts(productsPaginator.total || freshProducts.length);

        localStorage.setItem("cached_products", JSON.stringify(freshProducts));
        localStorage.setItem("cached_categories", JSON.stringify(freshCategories));
      } catch (err) {
        console.error("خطأ أثناء جلب البيانات:", err);
        setError(err.response?.data?.message || err.message || "تعذر الاتصال بخادم المتجر (Laravel)");
      } finally {
        setIsLoading(false); // أوقف التحميل سواء نجح أو فشل
      }
    }

    fetchData();
  }, []); // 👈 قوسان فارغان: اطلب من السيرفر مرة واحدة فقط أول ما يفتح الموقع!

  const { t, isRTL } = useLanguage();

  // 3. مراقبة السلة واللغة لتغيير عنوان المتصفح
  useEffect(() => {
    if (cartCount > 0) {
      document.title = isRTL ? `🛒 (${cartCount}) في السلة - ZAIN` : `🛒 (${cartCount}) in Cart - ZAIN`;
    } else {
      document.title = isRTL ? "ZAIN | متجر زَيْن الفاخر" : "ZAIN | Modern Luxury Store";
    }
  }, [cartCount, isRTL]);

  // 4. فحص التوكن وجلب محتويات السلّة الحقيقية من الداتابيز
  useEffect(() => {
    if (!token) {
      setCartCount(0);
      return;
    }

    // تأخير زمني خفيف 150ms لإفساح الطريق لطلب المنتجات الأساسي
    const timer = setTimeout(async () => {
      try {
        const cartRes = await api.get("/cart");
        const count = cartRes.data.data?.items_count || 0;
        setCartCount(count);
        localStorage.setItem("cart_count", String(count));
      } catch (err) {
        if (err.response && err.response.status === 401) {
          logout();
          setCartCount(0);
        } else {
          console.error("فشل في قراءة بيانات السلة:", err);
        }
      }
    }, 150);

    return () => clearTimeout(timer);
  }, [token]);

  // 5. دالة إضافة منتج للسلة الحقيقية في قاعدة بيانات MySQL
  async function handleAddToCart(product, quantity = 1) {
    // 🛡️ فحص أمني: هل المستخدم مسجل دخول؟
    if (!token) {
      toast.warning(
        isRTL
          ? "يرجى تسجيل الدخول أولاً لتتمكن من إضافة المنتجات إلى سلة مشترياتك!"
          : "Please sign in first to add products to your cart!"
      );
      openLoginModal(); // افتح نافذة الدخول فوراً من خزان AuthContext
      return;
    }

    try {
      // 🚀 إرسال طلب POST إلى شباك لارافيل عبر Axios الموحد
      const response = await api.post("/cart", {
        product_id: product.id,
        quantity: quantity,
      });

      // 🎉 نجاح: لارافيل كتب في قاعدة البيانات! نحدّث الشاشة والعداد
      toast.success(
        isRTL
          ? (response.data.message || "تمت إضافة المنتج إلى السلة بنجاح!")
          : "Item added to cart successfully!"
      );

      // تحديث عداد السلة بقراءة العدد الحقيقي الجديد من السيرفر
      const cartRes = await api.get("/cart");
      const count = cartRes.data.data?.items_count || 0;
      setCartCount(count);
      localStorage.setItem("cart_count", String(count));

    } catch (err) {
      toast.error(
        isRTL
          ? (err.response?.data?.message || err.message)
          : "Failed to add item to cart"
      );
    }
  }

  // 6. إزالة التكرار من التصنيفات لعرض الأسماء الفريدة فقط
  const uniqueCategories = categories.filter(
    (cat, index, self) => index === self.findIndex((c) => c.name === cat.name)
  );

  // 7. دالة تحميل المزيد من المنتجات (Load More الـ 79 منتجاً)
  async function handleLoadMore() {
    if (currentPage >= lastPage || isLoadingMore) return;

    try {
      setIsLoadingMore(true);
      const nextPage = currentPage + 1;

      // 🚀 جلب الصفحة التالية عبر Axios الموحد
      const response = await api.get(`/products?page=${nextPage}`);
      const newItems = response.data?.data?.data || [];

      // دمج المنتجات الجديدة بسلاسة مع المنتجات السابقة
      setProducts((prev) => [...prev, ...newItems]);
      setCurrentPage(response.data?.data?.current_page || nextPage);
      setLastPage(response.data?.data?.last_page || lastPage);
    } catch (err) {
      toast.error(
        isRTL
          ? (err.response?.data?.message || err.message)
          : "Failed to load more products"
      );
    } finally {
      setIsLoadingMore(false);
    }
  }

  return (
    <BrowserRouter>
      {/* 🚀 تمرير الشاشة تلقائياً لأعلى الصفحة عند النقر على أي رابط */}
      <ScrollToTop />

      {/* 🚦 جدول المسارات: توجيه الروابط بحسب مسار المتصفح */}
      <Routes>
        {/* 1. واجهة المتجر العامة للزبائن (تحمل الـ Navbar العام والـ Footer) */}
        <Route
          element={
            <div className="min-h-screen font-sans flex flex-col">
              <Navbar cartCount={cartCount} />
              <div className="flex-1">
                <Outlet />
              </div>
              <Footer />
            </div>
          }
        >
          {/* المسار الرئيسي / يعرض صفحة المتجر */}
          <Route
            path="/"
            element={
              <StorePage
                products={products}
                categories={categories}
                uniqueCategories={uniqueCategories}
                isLoading={isLoading}
                error={error}
                onAddToCart={handleAddToCart}
                handleLoadMore={handleLoadMore}
                currentPage={currentPage}
                lastPage={lastPage}
                isLoadingMore={isLoadingMore}
                totalProducts={totalProducts}
                favoriteIds={favoriteIds}
                onToggleFavorite={handleToggleFavorite}
              />
            }
          />

          {/* المسار /login يعرض صفحة تسجيل الدخول المقسمة */}
          <Route
            path="/login"
            element={<AuthPage initialMode="login" />}
          />

          {/* المسار /register يعرض صفحة إنشاء الحساب المقسمة */}
          <Route
            path="/register"
            element={<AuthPage initialMode="register" />}
          />

          {/* المسار /product/:id يعرض صفحة تفاصيل المنتج المستقلة */}
          <Route
            path="/product/:id"
            element={
              <ProductDetailsPage
                onAddToCart={handleAddToCart}
                favoriteIds={favoriteIds}
                onToggleFavorite={handleToggleFavorite}
              />
            }
          />

          {/* المسار /profile يعرض الملف الشخصي والمفضلة وتغيير كلمة المرور */}
          <Route
            path="/profile"
            element={
              <ProfilePage
                products={products}
                favoriteIds={favoriteIds}
                onToggleFavorite={handleToggleFavorite}
                onAddToCart={handleAddToCart}
              />
            }
          />

          {/* المسار /cart يعرض صفحة السلة */}
          <Route
            path="/cart"
            element={
              <CartPage
                token={token}
                onOpenLogin={openLoginModal}
                onCartUpdated={(count) => setCartCount(count)}
              />
            }
          />

          {/* المسار /checkout يعرض صفحة إتمام الطلب والدفع - محمي للمسجلين */}
          <Route
            path="/checkout"
            element={
              <ProtectedRoute>
                <CheckoutPage
                  onOrderPlaced={(count) => setCartCount(count)}
                />
              </ProtectedRoute>
            }
          />
        </Route>

        {/* 2. لوحة التحكم الإدارية (Admin Dashboard) - محمية للمدراء فقط */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute requireAdmin={true}>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          {/* الشاشة الافتراضية: لوحة الإحصائيات العامة */}
          <Route
            index
            element={
              <DashboardOverview
                products={products}
                categories={uniqueCategories}
              />
            }
          />

          {/* إدارة الأقسام والتصنيفات */}
          <Route
            path="categories"
            element={<CategoriesManager />}
          />

          {/* إدارة المنتجات والكتالوج */}
          <Route
            path="products"
            element={<ProductsManager />}
          />

          {/* إدارة الطلبات وتغيير الحالات */}
          <Route
            path="orders"
            element={<OrdersManager />}
          />

          {/* إدارة المستخدمين والصلاحيات */}
          <Route
            path="users"
            element={<UsersManager />}
          />

          {/* الوثائق والفواتير الخاصة */}
          <Route
            path="documents"
            element={<DocumentsManager />}
          />
        </Route>
      </Routes>

      {/* نافذة تسجيل الدخول المنبثقة */}
      {showLoginModal && (
        <LoginModal
          onClose={closeLoginModal}
        />
      )}
    </BrowserRouter>
  );
}

export default App;
