export type Lang = "si" | "en" | "ta";
export const translations = {
  si: {
    tagline: "ඉගෙන ගන්න • පුහුණු වන්න • ජයගන්න",
    search: "සටහන් සහ ප්‍රශ්න පත්‍ර සොයන්න...",
    grades: "ශ්‍රේණි",
    resources: "අධ්‍යයන සම්පත්",
    latest: "නවතම සම්පත්",
    notes: "සටහන්",
    papers: "පසුගිය ප්‍රශ්න පත්‍ර",
    model: "ආදර්ශ ප්‍රශ්න පත්‍ර",
    answers: "පිළිතුරු / ලකුණු පටිපාටි",
    all: "සියල්ල",
    grade: "ශ්‍රේණිය",
    subject: "විෂය",
    type: "වර්ගය",
    year: "වසර",
    download: "බාගත කරන්න",
    noResults: "සම්පත් හමු නොවීය. පසුව නැවත උත්සාහ කරන්න.",
    admin: "පරිපාලක",
    login: "පරිපාලක පිවිසුම",
    upload: "සම්පතක් එක් කරන්න"
  },
  en: {
    tagline: "LEARN • PRACTICE • SUCCEED",
    search: "Search notes and past papers...",
    grades: "Grades",
    resources: "Learning resources",
    latest: "Latest resources",
    notes: "Notes",
    papers: "Past papers",
    model: "Model papers",
    answers: "Answers / Marking schemes",
    all: "All",
    grade: "Grade",
    subject: "Subject",
    type: "Type",
    year: "Year",
    download: "Download",
    noResults: "No resources found. Please try again later.",
    admin: "Admin",
    login: "Admin sign in",
    upload: "Add resource"
  },
  ta: {
    tagline: "கற்றுக்கொள் • பயிற்சி செய் • வெற்றி பெறு",
    search: "குறிப்புகள் மற்றும் வினாத்தாள்களைத் தேடுங்கள்...",
    grades: "தரங்கள்",
    resources: "கற்றல் வளங்கள்",
    latest: "புதிய வளங்கள்",
    notes: "குறிப்புகள்",
    papers: "கடந்தகால வினாத்தாள்கள்",
    model: "மாதிரி வினாத்தாள்கள்",
    answers: "விடைகள் / மதிப்பீட்டுத் திட்டங்கள்",
    all: "அனைத்தும்",
    grade: "தரம்",
    subject: "பாடம்",
    type: "வகை",
    year: "ஆண்டு",
    download: "பதிவிறக்கு",
    noResults: "வளங்கள் எதுவும் கிடைக்கவில்லை. பின்னர் மீண்டும் முயற்சிக்கவும்.",
    admin: "நிர்வாகம்",
    login: "நிர்வாக உள்நுழைவு",
    upload: "வளத்தைச் சேர்"
  }
} as const;

export function t(lang: Lang, key: keyof typeof translations.en) {
  return translations[lang][key] ?? translations.en[key];
}

