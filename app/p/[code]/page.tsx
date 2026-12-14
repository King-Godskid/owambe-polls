import { Suspense } from "react";
import { connection } from "next/server";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import VotePanel from "./vote-panel";
import type { PollResult } from "./types";

type PageProps = {
  params: Promise<{ code: string }>;
};

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

async function getResults(pollId: number): Promise<PollResult[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("poll_results")
    .select("option_id, label, position, votes")
    .eq("poll_id", pollId)
    .order("position", { ascending: true });

  if (error) {
    console.error("Could not load poll results:", error.message);
    throw new Error("Could not load poll results. Please refresh the page.");
  }

  return data;
}

async function PollContent({ params }: PageProps) {
  await connection();
  const { code } = await params;
  const supabase = await createClient();

  const { data: poll, error: pollError } = await supabase
    .from("polls")
    .select("id, code, question, is_open")
    .eq("code", code)
    .maybeSingle();

  if (pollError) {
    console.error("Could not load poll:", pollError.message);
    throw new Error("Could not load this poll. Please try again.");
  }
  if (!poll) {
    notFound();
  }

  const { data: options, error: optionsError } = await supabase
    .from("options")
    .select("id, label, position")
    .eq("poll_id", poll.id)
    .order("position", { ascending: true });

  if (optionsError) {
    console.error("Could not load poll options:", optionsError.message);
    throw new Error("Could not load poll options. Please try again.");
  }

  const voterId = (await cookies()).get("voter_id")?.value;
  let hasVoted = false;

  if (voterId && uuidPattern.test(voterId)) {
    const { data: existingVote, error: voteLookupError } = await supabase
      .from("votes")
      .select("id")
      .eq("poll_id", poll.id)
      .eq("voter_id", voterId)
      .maybeSingle();

    if (voteLookupError) {
      console.error("Could not check whether this browser voted:", voteLookupError.message);
      throw new Error("Could not check your vote. Please refresh the page.");
    }

    hasVoted = Boolean(existingVote);
  }

  const isClosed = !poll.is_open;
  const initialResults =
    isClosed || hasVoted ? await getResults(poll.id) : null;
  const initialKind = isClosed ? "closed" : hasVoted ? "already" : "";
  const initialNotice = isClosed
    ? "Voting is closed."
    : hasVoted
      ? "You've already voted on this poll."
      : "";

  return (
    <main className="relative flex min-h-full flex-1 items-center justify-center overflow-hidden bg-gradient-to-br from-indigo-700 via-fuchsia-700 to-orange-500 px-4 py-10 transition-colors dark:from-slate-950 dark:via-indigo-950 dark:to-slate-950 sm:px-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20 [background-image:radial-gradient(#fff_1px,transparent_1px)] [background-size:22px_22px]"
      />
      <article className="relative w-full max-w-2xl">
        <p className="mb-4 text-center text-sm font-black uppercase tracking-[0.25em] text-amber-200 dark:text-amber-300">
          Owambe Polls · Have your say
        </p>
        <h1 className="mb-8 text-center text-4xl font-black leading-tight tracking-tight text-white drop-shadow sm:text-6xl">
          {poll.question}
        </h1>

        <VotePanel
          code={poll.code}
          initialKind={initialKind}
          initialNotice={initialNotice}
          initialResults={initialResults}
          options={options}
          pollId={poll.id}
        />
      </article>
    </main>
  );
}

export default function PollPage({ params }: PageProps) {
  return (
    <Suspense
      fallback={
        <main className="flex flex-1 items-center justify-center bg-indigo-700 px-5 py-12">
          <p className="animate-pulse text-xl font-black text-white">
            Getting the party started…
          </p>
        </main>
      }
    >
      <PollContent params={params} />
    </Suspense>
  );
}
