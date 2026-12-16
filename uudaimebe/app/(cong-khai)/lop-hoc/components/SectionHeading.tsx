import { Sparkles } from "lucide-react";

type Props = {
  eyebrow: string;
  title: string;
  description: string;
};

export default function SectionHeading({ eyebrow, title, description }: Props) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <span className="inline-flex items-center gap-2 rounded-full border border-pink-100 bg-white px-4 py-2 text-[11px] font-bold tracking-wider text-[#D7407A]">
        <Sparkles className="h-3.5 w-3.5" />
        {eyebrow}
      </span>

      <h2 className="mt-5 text-2xl font-extrabold leading-tight text-[#42152D] sm:text-3xl lg:text-4xl">
        {title}
      </h2>

      <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-gray-500 sm:text-base">
        {description}
      </p>
    </div>
  );
}
