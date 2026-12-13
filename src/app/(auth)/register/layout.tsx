export default function RegisterLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="w-full">
      <div className="mx-auto w-full max-w-6xl px-3 py-4 sm:px-6 sm:py-6">{children}</div>
    </div>
  );
}
