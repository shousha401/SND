/**
 * SND CaseDesk - Bilingual i18n system
 * Supports Arabic (RTL) and English (LTR)
 */

export type Lang = "ar" | "en";

const STORAGE_KEY = "snd_language";

let currentLang: Lang = (localStorage.getItem(STORAGE_KEY) as Lang) || "ar";
let listeners: Array<() => void> = [];

export function getLang(): Lang {
  return currentLang;
}

export function setLang(lang: Lang) {
  currentLang = lang;
  localStorage.setItem(STORAGE_KEY, lang);
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  listeners.forEach(fn => fn());
}

export function toggleLang() {
  setLang(currentLang === "ar" ? "en" : "ar");
}

export function onLangChange(fn: () => void) {
  listeners.push(fn);
  return () => {
    listeners = listeners.filter(l => l !== fn);
  };
}

export function initI18n() {
  const saved = localStorage.getItem(STORAGE_KEY) as Lang;
  if (saved === "ar" || saved === "en") {
    currentLang = saved;
  }
  document.documentElement.lang = currentLang;
  document.documentElement.dir = currentLang === "ar" ? "rtl" : "ltr";
}

// Translation function
type Translations = Record<string, Record<Lang, string>>;

const translations: Translations = {
  // App name
  "app.title": { ar: "سند | SND", en: "SND | CaseDesk" },
  "app.subtitle": { ar: "مكتب سند للقضايا", en: "SND CaseDesk" },

  // Sidebar
  "nav.dashboard": { ar: "لوحة التحكم", en: "Dashboard" },
  "nav.cases": { ar: "القضايا", en: "Cases" },
  "nav.documents": { ar: "المستندات", en: "Documents" },
  "nav.audio": { ar: "الملاحظات الصوتية", en: "Audio Notes" },
  "nav.verdicts": { ar: "الأحكام والنتائج", en: "Verdicts" },
  "nav.ask": { ar: "اسأل سند", en: "Ask SND" },
  "nav.memory": { ar: "مراجعة الذاكرة", en: "Memory Review" },
  "nav.audit": { ar: "سجل النشاط", en: "Audit Logs" },
  "nav.settings": { ar: "الإعدادات", en: "Settings" },

  // Dashboard
  "dashboard.total_cases": { ar: "إجمالي القضايا", en: "Total Cases" },
  "dashboard.open_cases": { ar: "القضايا المفتوحة", en: "Open Cases" },
  "dashboard.documents": { ar: "المستندات", en: "Documents" },
  "dashboard.pending_memory": { ar: "الذاكرة المعلقة", en: "Pending Memory" },
  "dashboard.recent_cases": { ar: "أحدث القضايا", en: "Recent Cases" },
  "dashboard.recent_questions": { ar: "أحدث الأسئلة", en: "Recent SND Questions" },
  "dashboard.activity": { ar: "سجل النشاط", en: "Activity Timeline" },
  "dashboard.quick_actions": { ar: "إجراءات سريعة", en: "Quick Actions" },
  "dashboard.new_case": { ar: "قضية جديدة", en: "New Case" },
  "dashboard.upload_doc": { ar: "رفع مستند", en: "Upload Doc" },
  "dashboard.record_audio": { ar: "تسجيل صوتي", en: "Record Audio" },
  "dashboard.ask_snd": { ar: "اسأل سند", en: "Ask SND" },

  // Cases
  "cases.title": { ar: "القضايا", en: "Cases" },
  "cases.new": { ar: "قضية جديدة", en: "New Case" },
  "cases.search": { ar: "البحث في القضايا...", en: "Search cases..." },
  "cases.filter_area": { ar: "مجال الممارسة", en: "Practice Area" },
  "cases.filter_status": { ar: "الحالة", en: "Status" },
  "cases.all_areas": { ar: "كل المجالات", en: "All Areas" },
  "cases.all_statuses": { ar: "كل الحالات", en: "All Statuses" },
  "cases.no_cases": { ar: "لا توجد قضايا", en: "No cases found" },
  "cases.create_first": { ar: "أنشئ قضيتك الأولى", en: "Create your first case" },

  // Case Detail Tabs
  "tab.overview": { ar: "نظرة عامة", en: "Overview" },
  "tab.documents": { ar: "المستندات", en: "Documents" },
  "tab.notes": { ar: "الملاحظات", en: "Notes" },
  "tab.audio": { ar: "صوتي", en: "Audio" },
  "tab.verdicts": { ar: "الأحكام", en: "Verdicts" },
  "tab.timeline": { ar: "الجدول الزمني", en: "Timeline" },
  "tab.ask_snd": { ar: "اسأل سند", en: "Ask SND" },
  "tab.memory": { ar: "الذاكرة", en: "Memory" },

  // Status
  "status.open": { ar: "مفتوحة", en: "Open" },
  "status.closed": { ar: "مغلقة", en: "Closed" },
  "status.on_hold": { ar: "معلقة", en: "On Hold" },

  // Practice Areas
  "area.civil": { ar: "مدني", en: "Civil" },
  "area.criminal": { ar: "جنائي", en: "Criminal" },
  "area.family": { ar: "أسرة", en: "Family" },
  "area.rentals": { ar: "إيجارات", en: "Rentals" },
  "area.labor": { ar: "عمال", en: "Labor" },
  "area.commercial": { ar: "تجاري", en: "Commercial" },
  "area.administrative": { ar: "إداري", en: "Administrative" },
  "area.agricultural": { ar: "إصلاح زراعي", en: "Agricultural Reform" },
  "area.property": { ar: "ملكية / عقارات", en: "Property/Real Estate" },
  "area.other": { ar: "أخرى", en: "Other" },

  // Verdict
  "verdict.win": { ar: "فوز", en: "Win" },
  "verdict.lose": { ar: "خسارة", en: "Lose" },
  "verdict.partial": { ar: "جزئي", en: "Partial" },

  // Memory
  "memory.pending_review": { ar: "قيد المراجعة", en: "Pending Review" },
  "memory.approved": { ar: "معتمد", en: "Approved" },
  "memory.rejected": { ar: "مرفوض", en: "Rejected" },

  // Buttons
  "btn.save": { ar: "حفظ", en: "Save" },
  "btn.cancel": { ar: "إلغاء", en: "Cancel" },
  "btn.delete": { ar: "حذف", en: "Delete" },
  "btn.edit": { ar: "تعديل", en: "Edit" },
  "btn.upload": { ar: "رفع", en: "Upload" },
  "btn.record": { ar: "تسجيل", en: "Record" },
  "btn.stop": { ar: "إيقاف", en: "Stop" },
  "btn.ask": { ar: "اسأل", en: "Ask" },
  "btn.approve": { ar: "اعتماد", en: "Approve" },
  "btn.reject": { ar: "رفض", en: "Reject" },
  "btn.anonymize": { ar: "إخفاء الهوية", en: "Anonymize" },
  "btn.add": { ar: "إضافة", en: "Add" },
  "btn.view_all": { ar: "عرض الكل", en: "View All" },

  // Settings
  "settings.paths": { ar: "المسارات", en: "Paths" },
  "settings.ai": { ar: "تكوين الذكاء الاصطناعي", en: "AI Configuration" },
  "settings.appearance": { ar: "المظهر", en: "Appearance" },
  "settings.language": { ar: "اللغة", en: "Language" },

  // Language switcher
  "lang.ar": { ar: "العربية", en: "Arabic" },
  "lang.en": { ar: "English", en: "English" },
  "lang.switch": { ar: "English / العربية", en: "English / العربية" },

  // Case fields
  "field.case_number": { ar: "رقم القضية", en: "Case Number" },
  "field.case_year": { ar: "السنة", en: "Year" },
  "field.title": { ar: "العنوان", en: "Title" },
  "field.client": { ar: "العميل", en: "Client" },
  "field.opponent": { ar: "الخصم", en: "Opponent" },
  "field.court": { ar: "المحكمة", en: "Court" },
  "field.city": { ar: "المدينة", en: "City" },
  "field.practice_area": { ar: "مجال الممارسة", en: "Practice Area" },
  "field.stage": { ar: "المرحلة", en: "Case Stage" },
  "field.lawyer": { ar: "المحامي المسؤول", en: "Assigned Lawyer" },
  "field.facts": { ar: "ملخص الوقائع", en: "Facts Summary" },
  "field.legal_issue": { ar: "المسألة القانونية", en: "Legal Issue" },
  "field.status": { ar: "الحالة الحالية", en: "Current Status" },
  "field.next_hearing": { ar: "موعد الجلسة القادمة", en: "Next Hearing Date" },
  "field.internal_notes": { ar: "ملاحظات داخلية", en: "Internal Notes" },
  "field.confidentiality": { ar: "مستوى السرية", en: "Confidentiality" },
};

export function t(key: string): string {
  const trans = translations[key];
  return trans ? trans[currentLang] || trans["ar"] : key;
}

// Practice areas list
export const practiceAreas = [
  { key: "area.civil", value: "مدني" },
  { key: "area.criminal", value: "جنائي" },
  { key: "area.family", value: "أسرة" },
  { key: "area.rentals", value: "إيجارات" },
  { key: "area.labor", value: "عمال" },
  { key: "area.commercial", value: "تجاري" },
  { key: "area.administrative", value: "إداري" },
  { key: "area.agricultural", value: "إصلاح زراعي" },
  { key: "area.property", value: "ملكية / عقارات" },
  { key: "area.other", value: "أخرى" },
];

// Case stages
export const caseStages = [
  { key: "stage.filing", value: "الإيداع" },
  { key: "stage.investigation", value: "التحقيق" },
  { key: "stage.pretrial", value: "ما قبل المحاكمة" },
  { key: "stage.trial", value: "المحاكمة" },
  { key: "stage.appeal", value: "الاستئناف" },
  { key: "stage.enforcement", value: "التنفيذ" },
  { key: "stage.closed", value: "مغلقة" },
];

// Confidentiality levels
export const confidentialityLevels = [
  { key: "conf.public", value: "public_internal", label: { ar: "داخلي عام", en: "Public Internal" } },
  { key: "conf.private", value: "private_case", label: { ar: "خاص بالقضية", en: "Private Case" } },
  { key: "conf.restricted", value: "restricted", label: { ar: "مقيّد", en: "Restricted" } },
  { key: "conf.no_index", value: "do_not_index", label: { ar: "لا تفهرس", en: "Do Not Index" } },
];
