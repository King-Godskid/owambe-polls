"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { PollResult } from "@/app/p/[code]/types";

type LiveResultsProps = {
  pollId: number;
  startingResults: PollResult[];
  variant?: "vote" | "present";
};

const barColours = [
  "bg-fuchsia-500",
  "bg-orange-500",
  "bg-indigo-500",
  "bg-emerald-500",
  "bg-amber-500",
  "bg-cyan-500",
];

export default function LiveResults({
  pollId,
  startingResults,
  variant = "vote",
}: LiveResultsProps) {
  const supabase = useMemo(() => createClient(), []);
  const [results, setResults] = useState(startingResults);
  const [refreshError, setRefreshError] = useState("");
  const isPresent = variant === "present";

  useEffect(() => {
    let active = true;
    let refreshInProgress = false;

    async function refreshResults() {
      if (refreshInProgress) return;
      refreshInProgress = true;

      try {
        const { data, error } = await supabase
          .from("poll_results")
          .select("option_id, label, position, votes")
          .eq("poll_id", pollId)
          .order("position", { ascending: true });

        if (!active) return;
        if (error) {
          console.error("Could not refresh live poll results:", error.message);
          setRefreshError("Live results are temporarily unavailable.");
          return;
        }

        setResults(data);
        setRefreshError("");
      } catch (error) {
        if (!active) return;
        console.error("Could not refresh live poll results:", error);
        setRefreshError("Live results are temporarily unavailable.");
      } finally {
        refreshInProgress = false;
      }
    }

    const channel = supabase
      .channel(`poll-results-${pollId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "votes",
          filter: `poll_id=eq.${pollId}`,
        },
        () => {
          void refreshResults();
        },
      )
      .subscribe((status, error) => {
        if (!active) return;
        if (status === "SUBSCRIBED") {
          setRefreshError("");
        } else if (
          status === "CHANNEL_ERROR" ||
          status === "TIMED_OUT" ||
          status === "CLOSED"
        ) {
          if (error) {
            console.error("Live results subscription error:", error.message);
          }
          setRefreshError("Reconnecting to live results…");
        }
      });

    const timer = window.setInterval(() => {
      void refreshResults();
    }, 5000);

    return () => {
      active = false;
      window.clearInterval(timer);
      void supabase.removeChannel(channel);
    };
  }, [pollId, supabase]);

  const totalVotes = results.reduce((total, result) => total + result.votes, 0);

  return (
    <section
      aria-label="Poll results"
      className={
        isPresent
          ? "w-full rounded-3xl border border-slate-200 bg-white p-5 text-slate-950 shadow-2xl dark:border-white/20 dark:bg-slate-950/60 dark:text-white sm:p-8"
          : "rounded-3xl bg-white/95 p-5 text-slate-950 shadow-xl dark:bg-slate-900 dark:text-white sm:p-8"
      }
    >
      <div className="mb-6 flex items-end justify-between gap-3">
        <h2
          className={`font-black ${
            isPresent
              ? "text-2xl text-slate-950 dark:text-white sm:text-4xl"
              : "text-2xl text-slate-950 dark:text-white sm:text-3xl"
          }`}
        >
          Live results
        </h2>
        <p
          aria-live="polite"
          className={`shrink-0 rounded-full px-3 py-1 font-black ${
            isPresent
              ? "bg-amber-300 text-slate-950 sm:px-5 sm:py-2 sm:text-xl"
              : "bg-indigo-100 text-indigo-900 dark:bg-indigo-950 dark:text-indigo-200"
          }`}
        >
          {totalVotes} {totalVotes === 1 ? "vote" : "votes"}
        </p>
      </div>

      <ul className={isPresent ? "space-y-5 sm:space-y-7" : "space-y-5"}>
        {results.map((result, index) => {
          const percentage =
            totalVotes === 0
              ? 0
              : Math.round((result.votes / totalVotes) * 100);

          return (
            <li key={result.option_id}>
              <div className="mb-2 flex items-center justify-between gap-3">
                <span
                  className={`min-w-0 break-words font-bold ${
                    isPresent
                      ? "text-lg text-slate-900 dark:text-white sm:text-2xl"
                      : "text-slate-900 dark:text-slate-100"
                  }`}
                >
                  {result.label}
                </span>
                <span
                  className={`shrink-0 font-black ${
                    isPresent
                      ? "text-sm text-amber-700 dark:text-amber-200 sm:text-xl"
                      : "text-sm text-slate-700 dark:text-slate-300"
                  }`}
                >
                  {result.votes} · {percentage}%
                </span>
              </div>
              <div
                aria-label={`${result.label}: ${result.votes} votes, ${percentage}%`}
                className={`overflow-hidden rounded-full ${
                  isPresent
                    ? "h-5 bg-slate-200 dark:bg-white/20 sm:h-7"
                    : "h-4 bg-slate-200 dark:bg-slate-700"
                }`}
                role="img"
              >
                <div
                  className={`h-full rounded-full transition-all duration-700 ease-out ${barColours[index % barColours.length]}`}
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </li>
          );
        })}
      </ul>

      {refreshError && (
        <p
          aria-live="polite"
          className={`mt-4 text-sm font-semibold ${
            isPresent
              ? "text-amber-700 dark:text-amber-200"
              : "text-rose-700 dark:text-rose-300"
          }`}
        >
          {refreshError}
        </p>
      )}
    </section>
  );
}
