import Link from "next/link";
import { getI18n } from "@/lib/i18n/server";

export default async function NotFound() {
  const { t } = await getI18n();
  return (
    <div className="wrap flex min-h-[60vh] flex-col items-center justify-center text-center">
      <p className="font-display text-[7rem] font-extrabold leading-none text-saffron sm:text-[9rem]">404</p>
      <h1 className="mt-2 text-3xl font-extrabold text-brand">{t("nf.title")}</h1>
      <p className="mt-2 max-w-md text-soft">{t("nf.body")}</p>
      <Link href="/" className="btn-primary mt-6">{t("nf.home")}</Link>
    </div>
  );
}
