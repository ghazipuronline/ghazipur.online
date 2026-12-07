import RichText from "./RichText";

export default function ContentPage({ title, body }: { title: string; body: string }) {
  return (
    <div>
      <div className="grad-hero text-white"><div className="wrap py-14 sm:py-16"><h1 className="text-3xl font-extrabold sm:text-5xl">{title}</h1></div></div>
      <div className="wrap -mt-6 pb-10"><article className="card mx-auto max-w-3xl p-6 shadow-lift sm:p-10"><RichText text={body} /></article></div>
    </div>
  );
}
