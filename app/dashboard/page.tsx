import { Suspense } from "react";
import { redirect } from "next/navigation";
import { logOut } from "@/app/actions";
import { createClient } from "@/lib/supabase/server";
import NewPollForm from "./new-poll-form";
import PollList from "./poll-list";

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
        <PollList
          polls={polls.map(({ id, code, question, is_open }) => ({
            id,
            code,
            question,
            is_open,
          }))}
        />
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
