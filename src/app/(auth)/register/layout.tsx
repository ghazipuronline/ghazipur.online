import { Check } from "lucide-react";
import { getCurrentDistrict } from "@/lib/district";
import { getI18n } from "@/lib/i18n/server";
import { districtName } from "@/lib/i18n/dict";
import PlaceImage from "@/components/PlaceImage";
import { HERO_IMAGE } from "@/lib/place-images";

export default async function RegisterLayout({ children }: { children: React.ReactNode }) {
  const [district, { locale, t }] = await Promise.all([getCurrentDistrict(), getI18n()]);
  return (
    <div className="mx-auto grid min-h-[calc(100vh-68px)] max-w-[1400px] lg:grid-cols-[1fr_1.05fr]">
      <aside className="grad-hero relative hidden overflow-hidden text-white lg:block">
        <div aria-hidden="true" className="jaali pointer-events-none absolute inset-0 opacity-[.1]" />
        <div className="relative z-10 flex h-full flex-col p-12 xl:p-16">
          <h2 className="max-w-md text-4xl font-extrabold leading-[1.15] xl:text-5xl">{t("auth.panelTitle", { district: districtName(locale, district) })}</h2>
          <p className="mt-4 max-w-sm text-lg text-white/80">{t("auth.panelBody")}</p>
          <ul className="mt-6 space-y-2 text-white/90">
            {(["home.sellPerk1", "home.sellPerk2", "home.sellPerk3"] as const).map((k) => <li key={k} className="flex items-center gap-2.5"><span className="grid h-5 w-5 place-items-center rounded-full bg-saffron text-onsaffron"><Check className="h-3 w-3" /></span>{t(k)}</li>)}
          </ul>
          <div className="mt-auto pt-10"><PlaceImage src={HERO_IMAGE} hue={215} alt={t("place.tomb")} zoom className="mx-auto aspect-[5/4] w-72 rounded-b-3xl rounded-t-[10rem] border border-white/25 shadow-2xl xl:w-80" /></div>
        </div>
      </aside>
      <div className="flex items-start justify-center px-4 py-10 sm:px-8 lg:items-center lg:py-14">
        <div className="w-full max-w-lg animate-rise">{children}</div>
      </div>
    </div>
  );
}
