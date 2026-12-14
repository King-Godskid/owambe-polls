import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { logOut } from "@/app/actions";
import { createClient } from "@/lib/supabase/server";
import NewPollForm from "./new-poll-form";
import PollActions from "./poll-actions";

async function DashboardContent() {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) {
    console.error("Could not verify dashboard user:", userError.message);
    throw new Error("Could not verify your login. Please try again.");
  }
  if (!user) {
    redirect("/login");
  }

  const { data: polls, error: pollsError } = await supabase
    .from("polls")
    .select("id, code, question, is_open, created_at")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false });

  if (pollsError) {
    console.error("Could not load polls:", pollsError.message);
    throw new Error("Could not load your polls. Please refresh the page.");
  }

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 bg-slate-50 px-5 py-10 transition-colors dark:bg-slate-950 sm:px-8">
      <header className="mb-10 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-slate-950 px-6 py-5 pr-20 text-white shadow-xl sm:px-8 sm:pr-24">
        <p className="font-semibold">
          Logged in as <span className="text-amber-300">{user.email}</span>
        </p>
        <form action={logOut}>
          <button
            className="rounded-full border border-white/30 px-4 py-2 text-sm font-bold transition hover:bg-white/10"
            type="submit"
          >
            Log out
          </button>
        </form>
      </header>

      <section className="mb-12 rounded-3xl border-2 border-fuchsia-200 bg-white p-6 shadow-xl shadow-fuchsia-100/70 transition-colors dark:border-fuchsia-900 dark:bg-slate-900 dark:shadow-none sm:p-8">
        <p className="mb-2 text-sm font-black uppercase tracking-[0.2em] text-fuchsia-700 dark:text-fuchsia-300">
          Make it a moment
        </p>
        <h1 className="mb-6 text-3xl font-black tracking-tight text-slate-950 dark:text-white sm:text-4xl">
          New poll
        </h1>
        <NewPollForm />
      </section>

      <section>
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.2em] text-orange-600 dark:text-orange-300">
              Your party, your polls
            </p>
            <h2 className="mt-1 text-2xl font-black text-slate-950 dark:text-white sm:text-3xl">
              My polls
            </h2>
          </div>
          <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-bold text-amber-900 dark:bg-amber-950 dark:text-amber-200">
            {polls.length} {polls.length === 1 ? "poll" : "polls"}
          </span>
        </div>

        {polls.length === 0 ? (
          <p className="rounded-2xl border-2 border-dashed border-slate-300 bg-white p-8 text-center font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
            No polls yet. Create your first one above!
          </p>
        ) : (
          <ul className="space-y-4">
            {polls.map((poll) => {
              const sharePath = `/p/${poll.code}`;

              return (
                <li
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-colors dark:border-slate-800 dark:bg-slate-900 dark:shadow-none sm:p-6"
                  key={poll.id}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <h3 className="min-w-0 flex-1 text-xl font-black text-slate-950 dark:text-white">
                      {poll.question}
                    </h3>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-black uppercase tracking-wide ${
                        poll.is_open
                          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200"
                          : "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      }`}
                    >
                      {poll.is_open ? "Open" : "Closed"}
                    </span>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-3">
                    <PollActions
                      isOpen={poll.is_open}
                      pollId={poll.id}
                      sharePath={sharePath}
                    />
                    <Link
                      className="ml-auto rounded-lg bg-orange-500 px-4 py-2 text-sm font-black text-white transition hover:bg-orange-600 focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-orange-500"
                      href={`${sharePath}/present`}
                    >
                      Present
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </main>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-10 sm:px-8">
          <p className="animate-pulse rounded-2xl bg-slate-200 p-6 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            Loading your dashboard…
          </p>
        </main>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
