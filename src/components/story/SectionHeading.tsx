export default function SectionHeading({ title, note, children }: { title: string; note?: string; children?: React.ReactNode }) {
  return (
    <div className="reveal mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-tide pb-4">
      <div>
        <h2 className="font-display text-4xl leading-none md:text-5xl">{title}</h2>
        {note && <p className="mt-2 text-sm text-fog">{note}</p>}
      </div>
      {children}
    </div>
  );
}
