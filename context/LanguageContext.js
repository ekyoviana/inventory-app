"use client";

import { createContext, useContext, useEffect, useState } from "react";

import translations from "@/utils/translations";

const LanguageContext = createContext();

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState("id");

  useEffect(() => {
    const savedLang = localStorage.getItem("lang");

    if (savedLang) {
      setLang(savedLang);
    }
  }, []);

  const changeLanguage = (value) => {
    setLang(value);

    localStorage.setItem("lang", value);
  };

  const t = translations[lang];

  return (
    <LanguageContext.Provider
      value={{
        lang,
        changeLanguage,
        t,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
