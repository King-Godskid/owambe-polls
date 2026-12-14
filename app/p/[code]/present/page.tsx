import { Suspense } from "react";
import { QRCodeSVG } from "qrcode.react";
import { connection } from "next/server";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import LiveResults from "@/components/LiveResults";
import { createClient } from "@/lib/supabase/server";

type PageProps = {
  params: Promise<{ code: string }>;
};

async function PresentContent({ params }: PageProps) {
  await connection();
  const { code } = await params;
  const requestHeaders = await headers();
  const host = requestHeaders.get("host");

  if (!host) {
    throw new Error("The request host is missing; cannot build the poll link.");
  }

  const forwardedProtocol = requestHeaders
    .get("x-forwarded-proto")
    ?.split(",")[0]
    .trim();
  const protocol =
    forwardedProtocol === "https" || forwardedProtocol === "http"
      ? forwardedProtocol
      : host.startsWith("localhost") || host.startsWith("127.")
        ? "http"
        : "https";

  const supabase = await createClient();
  const { data: poll, error: pollError } = await supabase
    .from("polls")
    .select("id, code, question, is_open")
    .eq("code", code)
    .maybeSingle();

  if (pollError) {
    console.error("Could not load poll for presentation:", pollError.message);
    throw new Error("Could not load this poll. Please try again.");
  }
  if (!poll) {
    notFound();
  }

  const { data: results, error: resultsError } = await supabase
    .from("poll_results")
    .select("option_id, label, position, votes")
    .eq("poll_id", poll.id)
    .order("position", { ascending: true });

  if (resultsError) {
    console.error("Could not load presentation results:", resultsError.message);
    throw new Error("Could not load poll results. Please refresh the page.");
  }

  const voteLink = new URL(
    `/p/${encodeURIComponent(poll.code)}`,
    `${protocol}://${host}`,
  ).toString();

  return (
    <main className="flex min-h-screen flex-1 flex-col overflow-hidden bg-gradient-to-br from-slate-50 via-white to-fuchsia-50 px-5 py-6 text-slate-950 transition-colors dark:from-slate-950 dark:via-indigo-950 dark:to-fuchsia-950 dark:text-white sm:px-8 sm:py-8 lg:px-12">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-slate-300 pb-5 pr-14 dark:border-white/15 sm:mb-8 sm:pb-7 sm:pr-16">
        <p className="text-sm font-black uppercase tracking-[0.3em] text-fuchsia-800 dark:text-amber-300 sm:text-base">
          Owambe Polls · Live
        </p>
        <p
          className={`rounded-full px-4 py-2 text-sm font-black uppercase tracking-wide sm:text-base ${
            poll.is_open
              ? "bg-emerald-300 text-emerald-950"
              : "bg-slate-300 text-slate-950 dark:bg-slate-300 dark:text-slate-950"
          }`}
        >
          {poll.is_open ? "Live voting" : "Poll closed"}
        </p>
      </header>

      <h1 className="mx-auto mb-7 max-w-6xl text-center text-4xl font-black leading-tight tracking-tight text-slate-950 dark:text-white sm:mb-10 sm:text-6xl lg:text-7xl">
        {poll.question}
      </h1>

      {!poll.is_open && (
        <div className="mb-7 rounded-2xl bg-rose-500 px-5 py-4 text-center text-2xl font-black uppercase tracking-wide text-white shadow-xl sm:text-4xl">
          Voting closed
        </div>
      )}

      <div className="mx-auto grid w-full max-w-7xl flex-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(300px,380px)] lg:gap-10">
        <LiveResults
          pollId={poll.id}
          startingResults={results}
          variant="present"
        />

        <aside className="mx-auto w-full max-w-md rounded-3xl bg-white p-5 text-center text-slate-950 shadow-2xl dark:bg-slate-900 dark:text-white sm:p-7 lg:sticky lg:top-8">
          <p className="mb-4 text-xl font-black uppercase tracking-wide text-fuchsia-700 dark:text-fuchsia-300 sm:text-2xl">
            Scan to vote
          </p>
          <div className="mx-auto w-full max-w-[300px] rounded-2xl border border-slate-300 bg-white p-2 shadow-sm dark:border-slate-700">
            <QRCodeSVG
              bgColor="#ffffff"
              className="h-auto w-full"
              fgColor="#111827"
              level="M"
              marginSize={4}
              size={300}
              title={`QR code to vote in ${poll.question}`}
              value={voteLink}
            />
          </div>
          <p className="mt-4 break-all rounded-xl bg-slate-100 px-4 py-3 font-mono text-sm font-bold text-slate-800 dark:bg-slate-800 dark:text-slate-100 sm:text-base">
            {voteLink}
          </p>
        </aside>
      </div>
    </main>
  );
}

export default function PresentPage({ params }: PageProps) {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen flex-1 items-center justify-center bg-slate-950 px-6 text-white">
          <p className="animate-pulse text-2xl font-black">
            Setting up the big screen…
          </p>
        </main>
      }
    >
      <PresentContent params={params} />
    </Suspense>
  );
}
