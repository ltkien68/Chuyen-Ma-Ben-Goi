export default function SearchForm({ defaultValue = "" }: { defaultValue?: string }) {
  return (
    <form action="/truyen" role="search" className="relative">
      <input
        type="search"
        name="q"
        defaultValue={defaultValue}
        placeholder="Tìm truyện"
        aria-label="Tìm truyện"
        className="h-9 w-full rounded-md border border-tide bg-ink pl-3 pr-10 text-base text-bone placeholder:text-fog focus:border-wisp focus:outline-none md:text-sm"
      />
      <button type="submit" aria-label="Tìm" className="press absolute inset-y-0 right-0 grid w-9 place-items-center text-fog hover:text-wisp">
        <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
          <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" />
          <path stroke="currentColor" strokeWidth="2" strokeLinecap="round" d="m20 20-4-4" />
        </svg>
      </button>
    </form>
  );
}
