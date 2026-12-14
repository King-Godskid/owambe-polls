"use client";

import Link from "next/link";
import { useState } from "react";
import PollActions from "./poll-actions";

type Poll = {
  id: number;
  code: string;
  question: string;
  is_open: boolean;
};

export default function PollList({ polls: initialPolls }: { polls: Poll[] }) {
  const [polls, setPolls] = useState(initialPolls);

  function removePoll(pollId: number) {
    setPolls((currentPolls) =>
      currentPolls.filter((poll) => poll.id !== pollId),
    );
  }

  return (
    <>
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
                    onDeleted={() => removePoll(poll.id)}
                    pollId={poll.id}
                    question={poll.question}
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
    </>
  );
}
