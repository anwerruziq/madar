"use client";

import { useEffect } from "react";
import type { Locale } from "@/types/cms";

export function LangDirectionSync({ locale }: { locale: Locale }) {
  useEffect(() => {
    const html = document.documentElement;
    html.lang = locale;
    html.dir = locale === "ar" ? "rtl" : "ltr";
  }, [locale]);

  return null;
}
