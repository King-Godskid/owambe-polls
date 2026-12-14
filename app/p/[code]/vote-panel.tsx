"use client";

import { useActionState } from "react";
import LiveResults from "@/components/LiveResults";
import { vote } from "./actions";
import type { PollResult, VoteState } from "./types";

type PollOption = {
  id: number;
  label: string;
};

type VotePanelProps = {
  pollId: number;
  code: string;
  options: PollOption[];
  initialResults: PollResult[] | null;
  initialNotice: string;
  initialKind: VoteState["kind"];
};

const initialState: VoteState = {
  kind: "",
  message: "",
  results: null,
};

export default function VotePanel({
  pollId,
  code,
  options,
  initialResults,
  initialNotice,
  initialKind,
}: VotePanelProps) {
  const [state, formAction, isPending] = useActionState(vote, initialState);
  const results = state.results ?? initialResults;
  const notice = state.message || initialNotice;
  const kind = state.kind || initialKind;

  if (results) {
    return (
      <section className="space-y-6">
        {notice && (
          <div
            aria-live="polite"
            className={`rounded-2xl px-5 py-4 text-center text-lg font-black ${
              kind === "success"
                ? "bg-amber-200 text-amber-950 dark:bg-amber-300 dark:text-amber-950"
                : kind === "closed"
                  ? "bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-100"
                  : "bg-fuchsia-100 text-fuchsia-900 dark:bg-fuchsia-950 dark:text-fuchsia-100"
            }`}
          >
            {kind === "success" && (
              <span aria-hidden="true" className="mr-2">
                🎉
              </span>
            )}
            {notice}
            {kind === "success" && (
              <span aria-hidden="true" className="ml-2">
                🎊
              </span>
            )}
          </div>
        )}

        <LiveResults pollId={pollId} startingResults={results} />
      </section>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      <input name="code" type="hidden" value={code} />
      {options.map((option, index) => (
        <button
          className="flex min-h-16 w-full items-center gap-4 rounded-2xl border-2 border-white/80 bg-white px-5 py-4 text-left text-lg font-black text-slate-950 shadow-lg transition hover:-translate-y-0.5 hover:border-amber-300 hover:bg-amber-50 focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-amber-300 disabled:cursor-wait disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:hover:border-amber-300 dark:hover:bg-slate-800 sm:min-h-20 sm:px-7 sm:text-2xl"
          disabled={isPending}
          key={option.id}
          name="optionId"
          value={option.id}
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-fuchsia-100 text-base font-black text-fuchsia-800 dark:bg-fuchsia-950 dark:text-fuchsia-200">
            {String.fromCharCode(65 + index)}
          </span>
          <span className="break-words">{option.label}</span>
          {isPending && (
            <span className="ml-auto text-sm font-bold text-slate-500 dark:text-slate-400">
              Sending…
            </span>
          )}
        </button>
      ))}
      <p aria-live="polite" className="pt-2 text-center font-bold text-white">
        {state.message}
      </p>
    </form>
  );
}
