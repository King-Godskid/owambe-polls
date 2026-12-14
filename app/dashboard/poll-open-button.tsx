"use client";

import { useActionState, useEffect } from "react";
import { setPollOpen, type PollOpenState } from "./actions";

const initialState: PollOpenState = {
  message: "",
  success: false,
};

export default function PollOpenButton({
  pollId,
  isOpen,
  onReopenSuccess,
}: {
  pollId: number;
  isOpen: boolean;
  onReopenSuccess: () => void;
}) {
  const action = setPollOpen.bind(null, pollId, !isOpen);
  const [state, formAction, isPending] = useActionState(action, initialState);

  useEffect(() => {
    if (state.success && state.isOpen) {
      onReopenSuccess();
    }
  }, [onReopenSuccess, state]);

  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <form action={formAction}>
        <button
          className={`rounded-lg px-4 py-2 text-sm font-black text-white transition focus-visible:outline-4 focus-visible:outline-offset-2 disabled:cursor-wait disabled:opacity-60 ${
            isOpen
              ? "bg-rose-600 hover:bg-rose-700 focus-visible:outline-rose-400"
              : "bg-emerald-600 hover:bg-emerald-700 focus-visible:outline-emerald-400"
          }`}
          disabled={isPending}
          type="submit"
        >
          {isPending
            ? "Updating…"
            : isOpen
              ? "Close voting"
              : "Reopen"}
        </button>
      </form>
      {state.message && (
        <span
          aria-live="polite"
          className={`text-sm font-semibold ${
            state.success
              ? "text-emerald-700 dark:text-emerald-300"
              : "text-rose-700 dark:text-rose-300"
          }`}
        >
          {state.message}
        </span>
      )}
    </span>
  );
}
