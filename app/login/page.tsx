"use client";

import { useActionState, useState } from "react";
import { logIn, signUp } from "./actions";

const initialState = { message: "" };

export default function LoginPage() {
  const [loginState, loginAction, isLoggingIn] = useActionState(
    logIn,
    initialState,
  );
  const [signUpState, signUpAction, isSigningUp] = useActionState(
    signUp,
    initialState,
  );
  const [view, setView] = useState<"login" | "signup">("login");
  const isSigningUpView = view === "signup";
  const isPending = isSigningUpView ? isSigningUp : isLoggingIn;
  const message = isSigningUpView
    ? signUpState.message
    : loginState.message;

  return (
    <main className="relative flex flex-1 items-center justify-center overflow-hidden bg-gradient-to-br from-rose-100 via-amber-50 to-fuchsia-100 px-4 py-20 transition-colors dark:from-slate-950 dark:via-indigo-950 dark:to-slate-950 sm:px-6">
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -left-20 top-1/4 h-64 w-64 rounded-full blur-3xl ${
          isSigningUpView
            ? "bg-indigo-300/50 dark:bg-indigo-700/30"
            : "bg-rose-300/50 dark:bg-fuchsia-700/30"
        }`}
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -right-20 bottom-1/4 h-72 w-72 rounded-full blur-3xl ${
          isSigningUpView
            ? "bg-cyan-200/60 dark:bg-cyan-800/20"
            : "bg-amber-200/70 dark:bg-amber-700/20"
        }`}
      />

      <section
        className={`relative w-full max-w-xl rounded-[2rem] border bg-white/95 p-6 shadow-2xl backdrop-blur transition-colors dark:bg-slate-900/95 sm:p-10 ${
          isSigningUpView
            ? "border-indigo-200 shadow-indigo-200/50 dark:border-indigo-800 dark:shadow-indigo-950/50"
            : "border-rose-200 shadow-rose-200/50 dark:border-rose-900 dark:shadow-rose-950/50"
        }`}
      >
        <p
          className={`mb-3 text-xs font-black uppercase tracking-[0.24em] sm:text-sm ${
            isSigningUpView
              ? "text-indigo-700 dark:text-indigo-300"
              : "text-rose-700 dark:text-rose-300"
          }`}
        >
          Owambe Polls · Your voice matters
        </p>
        <h1
          className={`text-4xl font-black leading-[0.98] tracking-[-0.05em] sm:text-6xl ${
            isSigningUpView
              ? "text-indigo-950 dark:text-indigo-100"
              : "text-slate-950 dark:text-white"
          }`}
        >
          {isSigningUpView ? (
            <>
              CREATE YOUR
              <br />
              <span className="text-fuchsia-700 dark:text-fuchsia-300">
                ACCOUNT
              </span>
            </>
          ) : (
            <>
              YOUR VOICE
              <br />
              <span className="text-rose-600 dark:text-rose-300">
                IS HEARD
              </span>
            </>
          )}
        </h1>

        <p
          className={`mt-5 text-lg leading-relaxed sm:text-xl ${
            isSigningUpView
              ? "font-medium text-indigo-950 dark:text-indigo-100"
              : "font-elegant-script text-slate-700 dark:text-slate-200"
          }`}
        >
          {isSigningUpView
            ? "Bring your people together and let every opinion count."
            : "Share your opinion with the world with your votes. Create polls, vote on polls, and see what others think."}
        </p>

        <p className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 sm:text-base">
          {isSigningUpView
            ? "Create an account to start making polls."
            : "Log in or create an account to continue"}
        </p>

        <form
          action={isSigningUpView ? signUpAction : loginAction}
          className="mt-7 space-y-5"
        >
          <div>
            <label
              className="mb-2 block text-sm font-bold text-slate-800 dark:text-slate-200"
              htmlFor="email"
            >
              Email
            </label>
            <input
              autoComplete="email"
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-fuchsia-600 focus:ring-4 focus:ring-fuchsia-600/15 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500"
              id="email"
              name="email"
              required
              type="email"
            />
          </div>

          <div>
            <label
              className="mb-2 block text-sm font-bold text-slate-800 dark:text-slate-200"
              htmlFor="password"
            >
              Password
            </label>
            <input
              autoComplete={
                isSigningUpView ? "new-password" : "current-password"
              }
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-fuchsia-600 focus:ring-4 focus:ring-fuchsia-600/15 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500"
              id="password"
              minLength={6}
              name="password"
              required
              type="password"
            />
            <p className="text-sm opacity-70">
              Use at least 6 characters (8 or more is better). A special character is optional.
            </p>
          </div>

          <button
            className={`min-h-12 w-full rounded-xl px-5 py-3 font-black text-white shadow-lg transition hover:-translate-y-0.5 focus-visible:outline-4 focus-visible:outline-offset-3 disabled:cursor-not-allowed disabled:opacity-60 ${
              isSigningUpView
                ? "bg-indigo-700 shadow-indigo-900/20 hover:bg-indigo-800 focus-visible:outline-indigo-500"
                : "bg-rose-600 shadow-rose-900/20 hover:bg-rose-700 focus-visible:outline-rose-500"
            }`}
            disabled={isPending}
            type="submit"
          >
            {isPending
              ? isSigningUpView
                ? "Creating account…"
                : "Logging in…"
              : isSigningUpView
                ? "Create account"
                : "Log in"}
          </button>
        </form>

        <div aria-live="polite" className="mt-4 min-h-6 text-sm">
          {message && (
            <p className="font-semibold text-rose-700 dark:text-rose-300">
              {message}
            </p>
          )}
        </div>

        {isSigningUpView ? (
          <p className="mt-3 text-center text-sm text-slate-700 dark:text-slate-300">
            Already have an account?{" "}
            <a
              className="font-bold text-indigo-700 underline decoration-indigo-300 underline-offset-4 hover:text-indigo-900 focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:text-indigo-300 dark:hover:text-indigo-100 dark:focus-visible:outline-indigo-300"
              href="/login"
            >
              Back to log in
            </a>
          </p>
        ) : (
          <p className="mt-3 text-center text-sm text-slate-700 dark:text-slate-300">
            New here?{" "}
            <button
              className="font-bold text-rose-700 underline decoration-rose-300 underline-offset-4 hover:text-rose-900 focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 dark:text-rose-300 dark:hover:text-rose-100 dark:focus-visible:outline-rose-300"
              onClick={() => setView("signup")}
              type="button"
            >
              Sign up
            </button>
          </p>
        )}
      </section>
    </main>
  );
}
