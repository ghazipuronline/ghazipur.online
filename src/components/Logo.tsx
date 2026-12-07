import Link from "next/link";

export function LogoFull({ className = "h-12", forceDark = false }: { className?: string; forceDark?: boolean }) {
  if (forceDark) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src="/brand/logo-dark.png" alt="Ghazipur Online" className={`${className} w-auto`} />;
  }
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/logo.png" alt="Ghazipur Online" className={`${className} w-auto only-light`} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/logo-dark.png" alt="Ghazipur Online" className={`${className} w-auto only-dark`} />
    </>
  );
}

export default function BrandLink() {
  return (
    <Link href="/" className="group flex items-center" aria-label="Ghazipur Online">
      <span className="transition-transform duration-300 group-hover:scale-[1.03]">
        <LogoFull className="h-[52px] max-md:max-w-[calc(100vw-13rem)] object-contain md:h-11" />
      </span>
    </Link>
  );
}
