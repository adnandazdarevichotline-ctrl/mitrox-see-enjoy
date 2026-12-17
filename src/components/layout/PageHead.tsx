export default function PageHead({
  eyebrow,
  title,
  text,
}: {
  eyebrow: string;
  title: string;
  text: string;
}) {
  return (
    <header className="mb-7 sm:mb-9">
      <p className="text-[9px] font-semibold uppercase tracking-[0.46em] text-[#7E93AB] sm:text-[10px]">
        {eyebrow}
      </p>
      <h1 className="mt-2 font-display text-2xl font-bold leading-tight gold-gradient-text sm:text-4xl">
        {title}
      </h1>
      <p className="mt-2.5 max-w-2xl text-xs leading-relaxed text-[#9FB3C8] sm:text-sm">
        {text}
      </p>
    </header>
  );
}
