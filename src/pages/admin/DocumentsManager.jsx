import { useState, useEffect } from "react";
import api from "../../services/api";
import { useToast } from "../../context/ToastContext";

function DocumentsManager() {
  const { toast } = useToast();
  const [documents, setDocuments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // جلب الوثائق الحقيقية من قاعدة بيانات لارافيل عبر Axios الموحد
  useEffect(() => {
    async function loadDocs() {
      try {
        setIsLoading(true);
        const res = await api.get("/admin/documents");
        if (res.data?.data) {
          setDocuments(res.data.data);
        }
      } catch (err) {
        console.error("فشل جلب الوثائق:", err);
      } finally {
        setIsLoading(false);
      }
    }

    loadDocs();
  }, []);

  const [selectedType, setSelectedType] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDocForNotes, setSelectedDocForNotes] = useState(null);

  const typeLabels = {
    all: "جميع الوثائق",
    invoice: "فواتير 🧾",
    contract: "عقود 📑",
    receipt: "سندات 💵",
    official: "مستندات رسمية 📜",
  };

  const typeColors = {
    invoice: "bg-blue-50 text-blue-700 border-blue-200",
    contract: "bg-purple-50 text-purple-700 border-purple-200",
    receipt: "bg-emerald-50 text-emerald-700 border-emerald-200",
    official: "bg-amber-50 text-amber-700 border-amber-200",
  };

  const filteredDocs = documents.filter((doc) => {
    const matchesType = selectedType === "all" || doc.type === selectedType;
    const matchesSearch =
      doc.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.notes.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesType && matchesSearch;
  });

  function handleDownload(doc) {
    toast.info(`جاري بدء تنزيل الملف المشفّر: ${doc.file_name}`);
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      
      {/* 1. الترويسة */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 sm:p-7 rounded-[2rem] border border-slate-200/80 shadow-sm">
        <div>
          <h1 className="text-xl font-black text-slate-950">الوثائق والفواتير الخاصة 📄</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            مركز الأرشيف الإلكتروني الآمن للمستندات والفواتير والعقود الرسمية
          </p>
        </div>

        <button
          onClick={() => toast.info("سيتم تفعيل نافذة رفع وثيقة جديدة للباك إند!")}
          className="px-6 py-3 bg-slate-950 hover:bg-slate-800 text-white font-black text-xs rounded-full transition shadow-sm cursor-pointer flex items-center gap-2 self-start sm:self-auto active:scale-95"
        >
          <span>📤</span>
          <span>رفع وثيقة جديدة</span>
        </button>
      </div>

      {/* 2. شريط البحث وفلاتر الأنواع */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm">🔍</span>
          <input
            type="text"
            placeholder="ابحث بعنوان الوثيقة أو الملاحظات..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pr-11 pl-4 py-2.5 bg-white border border-slate-200/80 focus:border-slate-950 rounded-full text-xs font-bold outline-none transition shadow-xs"
          />
        </div>

        {/* فلاتر النوع */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs font-bold w-full sm:w-auto">
          {Object.keys(typeLabels).map((t) => (
            <button
              key={t}
              onClick={() => setSelectedType(t)}
              className={`px-4 py-2 rounded-full transition cursor-pointer whitespace-nowrap ${
                selectedType === t
                  ? "bg-slate-950 text-white shadow-sm font-black"
                  : "bg-white text-slate-700 border border-slate-200/80 hover:bg-slate-100"
              }`}
            >
              {typeLabels[t]}
            </button>
          ))}
        </div>
      </div>

      {/* 3. شبكة كروت الوثائق */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredDocs.map((doc) => (
          <div
            key={doc.id}
            className="bg-white p-6 rounded-[2rem] border border-slate-200/80 shadow-sm hover:border-slate-300 transition flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className={`text-[10px] font-extrabold px-3 py-1 rounded-full border ${typeColors[doc.type]}`}>
                  {typeLabels[doc.type]}
                </span>
                <span className="text-[11px] font-bold text-slate-400">{doc.file_size}</span>
              </div>

              <h3 className="font-black text-slate-950 text-base mb-1.5 leading-snug">
                {doc.title}
              </h3>

              <p className="text-xs text-slate-600 mb-3 bg-slate-50 p-3 rounded-2xl border border-slate-100">
                💬 {doc.notes}
              </p>

              <div className="flex items-center justify-between text-[11px] text-slate-400 pb-2">
                <span>👤 بواسطة: {doc.user_name}</span>
                <span>📅 {doc.created_at}</span>
              </div>
            </div>

            {/* أزرار التحميل والمعاينة */}
            <div className="flex items-center justify-between pt-3 mt-3 border-t border-slate-100">
              <span className="text-xs font-mono text-slate-400 truncate max-w-[150px]">
                {doc.file_name}
              </span>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSelectedDocForNotes(doc)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-full transition cursor-pointer border border-slate-200/60"
                >
                  معاينة 👁️
                </button>
                <button
                  onClick={() => handleDownload(doc)}
                  className="px-4 py-2 bg-slate-950 hover:bg-slate-800 text-white font-bold text-xs rounded-full transition shadow-xs cursor-pointer flex items-center gap-1.5"
                >
                  <span>تحميل</span>
                  <span>📥</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 4. نافذة المعاينة السريعة للملاحظات والوثيقة */}
      {selectedDocForNotes && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="font-black text-slate-900 text-base">تفاصيل الوثيقة الرسمية</h3>
              <button onClick={() => setSelectedDocForNotes(null)} className="text-slate-400 hover:text-slate-600 p-1">
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs mb-6">
              <div>
                <span className="text-slate-400 block mb-0.5">العنوان:</span>
                <p className="font-bold text-slate-900">{selectedDocForNotes.title}</p>
              </div>
              <div>
                <span className="text-slate-400 block mb-0.5">اسم الملف على الخادم:</span>
                <p className="font-mono text-indigo-600 bg-indigo-50 p-2 rounded-xl">{selectedDocForNotes.file_name}</p>
              </div>
              <div>
                <span className="text-slate-400 block mb-0.5">الملاحظات والشروحات:</span>
                <p className="text-slate-700 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                  {selectedDocForNotes.notes}
                </p>
              </div>
            </div>

            <button
              onClick={() => {
                handleDownload(selectedDocForNotes);
                setSelectedDocForNotes(null);
              }}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl transition shadow-md shadow-indigo-600/20 cursor-pointer"
            >
              📥 بدء التحميل المباشر للملف
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

export default DocumentsManager;