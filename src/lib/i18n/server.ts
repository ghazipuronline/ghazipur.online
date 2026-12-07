import { cookies } from "next/headers";
import { DEFAULT_LOCALE, LOCALE_COOKIE, type Key, type Locale, translate } from "./dict";

export async function getLocale(): Promise<Locale> {
  const store = await cookies();
  const v = store.get(LOCALE_COOKIE)?.value;
  return v === "hi" || v === "en" ? v : DEFAULT_LOCALE;
}

export async function getI18n() {
  const locale = await getLocale();
  const t = (key: Key, vars?: Record<string, string | number>) => translate(locale, key, vars);
  return { locale, t };
}
