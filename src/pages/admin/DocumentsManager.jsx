import { useState, useEffect } from "react";
import api from "../../services/api";
import { useToast } from "../../context/ToastContext";
import { useLanguage } from "../../context/LanguageContext";

function DocumentsManager() {
  const { toast } = useToast();
  const { t, isRTL } = useLanguage();
  const [documents, setDocuments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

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
    all: isRTL ? "جميع الوثائق" : "All Documents",
    invoice: isRTL ? "فواتير 🧾" : "Invoices 🧾",
    contract: isRTL ? "عقود 📑" : "Contracts 📑",
    receipt: isRTL ? "سندات 💵" : "Receipts 💵",
    official: isRTL ? "مستندات رسمية 📜" : "Official Docs 📜",
  };

  const typeColors = {
    invoice: "bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800/40",
    contract: "bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-400 border-purple-200 dark:border-purple-800/40",
    receipt: "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/40",
    official: "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800/40",
  };

  const filteredDocs = documents.filter((doc) => {
    const matchesType = selectedType === "all" || doc.type === selectedType;
    const matchesSearch =
      doc.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.notes.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesType && matchesSearch;
  });

  function handleDownload(doc) {
    toast.info(isRTL ? `جاري بدء تنزيل الملف: ${doc.file_name}` : `Downloading: ${doc.file_name}`);
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-200 transition-colors">
      
      {/* 1. الترويسة */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-[#12151e] p-6 sm:p-7 rounded-[2rem] border border-slate-200/80 dark:border-white/10 shadow-sm transition-colors">
        <div>
          <h1 className="text-xl font-black text-slate-950 dark:text-white">{t("admin.documents")} 📄</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            {isRTL ? "الأرشيف الإلكتروني الآمن للمستندات والفواتير والعقود الرسمية" : "Secure archive for official contracts, invoices, and reports"}
          </p>
        </div>

        <button
          onClick={() => toast.info(isRTL ? "سيتم تفعيل نافذة رفع وثيقة جديدة للباك إند!" : "Document upload enabled")}
          className="px-6 py-3 bg-slate-950 hover:bg-slate-800 text-white dark:bg-[#e2e8f0] dark:text-slate-950 dark:hover:bg-[#cbd5e1] font-black text-xs rounded-full transition shadow-sm cursor-pointer flex items-center gap-2 self-start sm:self-auto active:scale-95"
        >
          <span>📤</span>
          <span>{isRTL ? "رفع وثيقة جديدة" : "Upload Document"}</span>
        </button>
      </div>

      {/* 2. شريط البحث وفلاتر الأنواع */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <span className={`absolute ${isRTL ? "right-4" : "left-4"} top-1/2 -translate-y-1/2 text-slate-400 text-sm`}>🔍</span>
          <input
            type="text"
            placeholder={isRTL ? "ابحث بعنوان الوثيقة أو الملاحظات..." : "Search document or notes..."}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={`w-full ${isRTL ? "pr-11 pl-4" : "pl-11 pr-4"} py-2.5 bg-white dark:bg-[#181c28] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white focus:border-slate-950 dark:focus:border-white/30 rounded-full text-xs font-bold outline-none transition shadow-xs`}
          />
        </div>

        {/* فلاتر النوع */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs font-bold w-full sm:w-auto scrollbar-none">
          {Object.keys(typeLabels).map((key) => (
            <button
              key={key}
              onClick={() => setSelectedType(key)}
              className={`px-4 py-2 rounded-full transition cursor-pointer whitespace-nowrap ${
                selectedType === key
                  ? "bg-slate-950 text-white dark:bg-[#e2e8f0] dark:text-slate-950 shadow-sm font-black"
                  : "bg-white dark:bg-[#181c28] text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-[#202538]"
              }`}
            >
              {typeLabels[key]}
            </button>
          ))}
        </div>
      </div>

      {/* 3. شبكة كروت الوثائق */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredDocs.map((doc) => (
          <div
            key={doc.id}
            className="bg-white dark:bg-[#12151e] p-6 rounded-[2rem] border border-slate-200/80 dark:border-white/10 shadow-sm hover:border-slate-300 dark:hover:border-white/20 transition flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className={`text-[10px] font-extrabold px-3 py-1 rounded-full border ${typeColors[doc.type] || "bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-300"}`}>
                  {typeLabels[doc.type] || doc.type}
                </span>
                <span className="text-[11px] font-bold text-slate-400">{doc.file_size}</span>
              </div>

              <h3 className="font-black text-slate-950 dark:text-white text-base mb-1.5 leading-snug">
                {doc.title}
              </h3>

              <p className="text-xs text-slate-600 dark:text-slate-300 mb-3 bg-slate-50 dark:bg-[#181c28] p-3 rounded-2xl border border-slate-100 dark:border-white/10">
                💬 {doc.notes}
              </p>

              <div className="flex items-center justify-between text-[11px] text-slate-400 pb-2">
                <span>👤 {isRTL ? "بواسطة:" : "By:"} {doc.user_name}</span>
                <span>📅 {doc.created_at}</span>
              </div>
            </div>

            {/* أزرار التحميل والمعاينة */}
            <div className="flex items-center justify-between pt-3 mt-3 border-t border-slate-100 dark:border-white/10">
              <span className="text-xs font-mono text-slate-400 truncate max-w-[150px]">
                {doc.file_name}
              </span>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSelectedDocForNotes(doc)}
                  className="px-4 py-2 bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/20 text-slate-800 dark:text-slate-200 font-bold text-xs rounded-full transition cursor-pointer border border-slate-200/60 dark:border-white/10"
                >
                  {isRTL ? "معاينة 👁️" : "Preview 👁️"}
                </button>
                <button
                  onClick={() => handleDownload(doc)}
                  className="px-4 py-2 bg-slate-950 hover:bg-slate-800 text-white dark:bg-white dark:text-slate-950 dark:hover:bg-slate-200 font-bold text-xs rounded-full transition shadow-xs cursor-pointer flex items-center gap-1.5"
                >
                  <span>{isRTL ? "تحميل" : "Download"}</span>
                  <span>📥</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 4. نافذة المعاينة السريعة للملاحظات والوثيقة */}
      {selectedDocForNotes && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-[#12151e] rounded-[2.5rem] p-6 sm:p-8 max-w-md w-full shadow-2xl border border-slate-200/90 dark:border-white/10 transition-colors">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-white/10 mb-4">
              <h3 className="font-black text-slate-950 dark:text-white text-base">{isRTL ? "تفاصيل الوثيقة الرسمية" : "Official Document Details"}</h3>
              <button onClick={() => setSelectedDocForNotes(null)} className="w-8 h-8 rounded-full bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/20 text-slate-700 dark:text-slate-300 flex items-center justify-center font-bold text-xs transition cursor-pointer">
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs mb-6">
              <div>
                <span className="text-slate-400 block mb-0.5">{isRTL ? "العنوان:" : "Title:"}</span>
                <p className="font-bold text-slate-900 dark:text-white">{selectedDocForNotes.title}</p>
              </div>
              <div>
                <span className="text-slate-400 block mb-0.5">{isRTL ? "اسم الملف على الخادم:" : "Server Filename:"}</span>
                <p className="font-mono text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 p-2 rounded-xl">{selectedDocForNotes.file_name}</p>
              </div>
              <div>
                <span className="text-slate-400 block mb-0.5">{isRTL ? "الملاحظات والشروحات:" : "Notes & Details:"}</span>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-[#181c28] p-3 rounded-xl border border-slate-100 dark:border-white/10">
                  {selectedDocForNotes.notes}
                </p>
              </div>
            </div>

            <button
              onClick={() => {
                handleDownload(selectedDocForNotes);
                setSelectedDocForNotes(null);
              }}
              className="w-full py-3.5 bg-slate-950 hover:bg-slate-800 text-white dark:bg-[#e2e8f0] dark:text-slate-950 dark:hover:bg-[#cbd5e1] font-bold text-xs rounded-full transition shadow-md cursor-pointer flex items-center justify-center gap-2"
            >
              <span>📥</span>
              <span>{isRTL ? "بدء التحميل المباشر للملف" : "Download File Directly"}</span>
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

export default DocumentsManager;
