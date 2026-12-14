"use client";

import { useActionState } from "react";
import { createPoll, type CreatePollState } from "./actions";

const initialState: CreatePollState = { message: "", success: false };

export default function NewPollForm() {
  const [state, formAction, isPending] = useActionState(
    createPoll,
    initialState,
  );

  return (
    <form action={formAction} className="space-y-5">
      <div>
        <label
          className="mb-2 block text-sm font-bold text-slate-800 dark:text-slate-200"
          htmlFor="question"
        >
          Poll question
        </label>
        <input
          className="w-full rounded-xl border-2 border-slate-200 bg-white px-4 py-3 text-slate-950 outline-none transition focus:border-fuchsia-500 focus:ring-4 focus:ring-fuchsia-100 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:ring-fuchsia-900"
          id="question"
          maxLength={120}
          name="question"
          placeholder="Whose jollof wins?"
          required
        />
      </div>

      <fieldset>
        <legend className="mb-2 text-sm font-bold text-slate-800 dark:text-slate-200">
          Options <span className="font-normal text-slate-500 dark:text-slate-400">(2 to 6)</span>
        </legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index}>
              <label className="sr-only" htmlFor={`option-${index + 1}`}>
                Option {index + 1}
              </label>
              <input
                className="w-full rounded-xl border-2 border-slate-200 bg-white px-4 py-3 text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-fuchsia-500 focus:ring-4 focus:ring-fuchsia-100 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500 dark:focus:ring-fuchsia-900"
                id={`option-${index + 1}`}
                maxLength={60}
                name="options"
                placeholder={`Option ${index + 1}`}
              />
            </div>
          ))}
        </div>
      </fieldset>

      <button
        className="w-full rounded-xl bg-fuchsia-600 px-5 py-3.5 font-black text-white shadow-lg shadow-fuchsia-200 transition hover:-translate-y-0.5 hover:bg-fuchsia-700 disabled:cursor-wait disabled:opacity-60 sm:w-auto"
        disabled={isPending}
        type="submit"
      >
        {isPending ? "Creating poll…" : "Create poll"}
      </button>

      <p
        aria-live="polite"
        className={`text-sm font-semibold ${
          state.success
            ? "text-emerald-700 dark:text-emerald-300"
            : "text-rose-700 dark:text-rose-300"
        }`}
      >
        {state.message}
      </p>
    </form>
  );
}
