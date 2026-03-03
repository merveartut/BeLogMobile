import AsyncStorage from "@react-native-async-storage/async-storage";
import i18n, { ModuleType } from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./en.json";
import tr from "./tr.json";

// 💡 TypeScript için tip tanımı ekleyelim
const LANGUAGE_DETECTOR: any = {
  type: "languageDetector" as ModuleType,
  async: true,
  detect: async (callback: (lang: string) => void) => {
    const savedLanguage = await AsyncStorage.getItem("user-language");
    callback(savedLanguage || "tr");
  },
  init: () => {},
  cacheUserLanguage: async (lng: string) => {
    await AsyncStorage.setItem("user-language", lng);
  },
};

i18n
  .use(LANGUAGE_DETECTOR) // 👈 Detektörü buraya ekledik!
  .use(initReactI18next)
  .init({
    compatibilityJSON: "v4", // 👈 Hata veren kısmı v4 yaptık
    resources: {
      tr: { translation: tr },
      en: { translation: en },
    },
    fallbackLng: "tr",
    interpolation: {
      escapeValue: false,
    },
    react: {
      useSuspense: false, // Expo'da hata almamak için önerilir
    },
  });

export default i18n;
