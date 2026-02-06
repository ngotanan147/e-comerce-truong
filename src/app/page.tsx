import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <section className="border-b border-black/5 bg-zinc-50">
        <div className="content-wrap section-pad py-20 text-center">
          <h1 className="text-4xl font-semibold tracking-tight md:text-5xl mb-4">
            Welcome to the Store
          </h1>
          <p className="text-lg text-zinc-600 max-w-2xl mx-auto mb-8">
            This is the new homepage, decoupled from the CMS.
          </p>
          <div className="flex justify-center gap-4">
            <Link
              href="/store"
              className="inline-flex items-center justify-center rounded-full bg-[var(--foreground)] px-6 py-3 text-sm font-semibold text-[var(--background)] transition hover:bg-black/80"
            >
              Shop Now
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
