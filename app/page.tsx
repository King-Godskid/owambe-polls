import Link from "next/link";

const confetti = [
  "left-[8%] top-[15%] rotate-12 bg-amber-300",
  "right-[12%] top-[18%] -rotate-12 bg-cyan-300",
  "left-[14%] bottom-[20%] -rotate-6 bg-fuchsia-300",
  "right-[8%] bottom-[16%] rotate-12 bg-lime-300",
];

export default function Home() {
  return (
    <main className="relative isolate flex flex-1 items-center justify-center overflow-hidden bg-[#ff4d7d] px-5 py-20 text-center text-white transition-colors dark:bg-slate-950">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_20%_20%,#ffb627_0,transparent_28%),radial-gradient(circle_at_80%_75%,#9b5cff_0,transparent_32%),linear-gradient(135deg,#ff4d7d,#ff7a36)] dark:bg-[radial-gradient(circle_at_20%_20%,#312e81_0,transparent_28%),radial-gradient(circle_at_80%_75%,#581c87_0,transparent_32%),linear-gradient(135deg,#0f172a,#1e1b4b)]"
      />
      {confetti.map((classes) => (
        <span
          aria-hidden="true"
          className={`absolute -z-10 h-5 w-16 rounded-full opacity-90 sm:h-7 sm:w-24 ${classes}`}
          key={classes}
        />
      ))}

      <section className="w-full max-w-5xl">
        <p className="mb-5 text-sm font-black uppercase tracking-[0.3em] text-amber-100 dark:text-amber-200 sm:text-lg">
          Big vibes. Instant votes.
        </p>
        <h1 className="text-6xl font-black leading-[0.9] tracking-[-0.06em] drop-shadow-[0_8px_0_rgba(115,28,95,0.2)] sm:text-8xl md:text-9xl">
          Owambe
          <br />
          <span className="text-amber-300 dark:text-amber-200">Polls</span>
        </h1>
        <p className="mx-auto mt-8 max-w-2xl text-lg font-bold leading-relaxed text-white sm:text-2xl">
          Make a poll. Let your audience vote.
        </p>
        <Link
          className="mt-10 inline-flex min-h-16 items-center justify-center rounded-full bg-[#12213f] px-10 py-4 text-xl font-black text-white shadow-[0_8px_0_#071126] transition hover:-translate-y-1 hover:shadow-[0_12px_0_#071126] focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-white sm:text-2xl"
          href="/dashboard"
        >
          Start a poll
          <span aria-hidden="true" className="ml-3 text-amber-300">
            →
          </span>
        </Link>
      </section>
    </main>
  );
}
