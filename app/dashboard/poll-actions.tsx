"use client";

import { QRCodeSVG } from "qrcode.react";
import { useCallback, useEffect, useState } from "react";
import { deletePoll } from "./actions";
import PollOpenButton from "./poll-open-button";

export default function PollActions({
  pollId,
  isOpen,
  sharePath,
  question,
  onDeleted,
}: {
  pollId: number;
  isOpen: boolean;
  sharePath: string;
  question: string;
  onDeleted: () => void;
}) {
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [shareUrl, setShareUrl] = useState("");
  const [copyMessage, setCopyMessage] = useState("");
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteMessage, setDeleteMessage] = useState("");

  const openShare = useCallback((url: string) => {
    setShareUrl(url);
    setCopyMessage("");
    setIsShareOpen(true);
  }, []);

  const openShareAfterReopen = useCallback(() => {
    openShare(`${window.location.origin}${sharePath}`);
  }, [openShare, sharePath]);

  useEffect(() => {
    if (!isShareOpen && !isDeleteOpen) return;

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsShareOpen(false);
        setIsDeleteOpen(false);
      }
    }

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [isDeleteOpen, isShareOpen]);

  async function copyShareUrl() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopyMessage("Copied!");
    } catch {
      setCopyMessage("Could not copy. Select and copy the link above.");
    }
  }

  async function confirmDelete() {
    setIsDeleting(true);
    setDeleteMessage("");

    try {
      const result = await deletePoll(pollId);
      if (!result.success) {
        setDeleteMessage(result.message);
        return;
      }

      setIsDeleteOpen(false);
      onDeleted();
    } catch (error) {
      console.error("Could not delete poll:", error);
      setDeleteMessage("Could not delete the poll. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <button
          className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-fuchsia-300 bg-white px-4 py-2 text-sm font-bold text-fuchsia-800 transition hover:-translate-y-0.5 hover:border-fuchsia-500 hover:bg-fuchsia-50 focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-fuchsia-500 dark:border-fuchsia-800 dark:bg-slate-950 dark:text-fuchsia-200 dark:hover:bg-fuchsia-950"
          onClick={() =>
            openShare(`${window.location.origin}${sharePath}`)
          }
          type="button"
        >
          <svg
            aria-hidden="true"
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <circle cx="18" cy="5" r="3" />
            <circle cx="6" cy="12" r="3" />
            <circle cx="18" cy="19" r="3" />
            <path d="m8.6 10.7 6.8-4.4M8.6 13.3l6.8 4.4" />
          </svg>
          Share
        </button>
        <PollOpenButton
          isOpen={isOpen}
          onReopenSuccess={openShareAfterReopen}
          pollId={pollId}
        />
        <button
          className="inline-flex min-h-10 items-center rounded-lg border border-rose-300 bg-white px-4 py-2 text-sm font-bold text-rose-700 transition hover:border-rose-500 hover:bg-rose-600 hover:text-white focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-rose-600 dark:border-rose-800 dark:bg-slate-950 dark:text-rose-300 dark:hover:border-rose-500 dark:hover:bg-rose-700 dark:hover:text-white dark:focus-visible:outline-rose-400"
          onClick={() => {
            setDeleteMessage("");
            setIsDeleteOpen(true);
          }}
          type="button"
        >
          Delete
        </button>
      </div>

      {isDeleteOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-slate-950/70 px-4 py-8 backdrop-blur-sm">
          <section
            aria-labelledby={`delete-title-${pollId}`}
            aria-modal="true"
            className="relative my-auto w-full max-w-md rounded-3xl border border-slate-200 bg-white p-5 text-slate-900 shadow-2xl dark:border-slate-700 dark:bg-slate-900 dark:text-white sm:p-7"
            role="dialog"
          >
            <h2
              className="text-2xl font-black tracking-tight"
              id={`delete-title-${pollId}`}
            >
              Delete this poll?
            </h2>
            <p className="mt-3 break-words text-sm text-slate-600 dark:text-slate-300">
              This will permanently delete “{question}” and its results. This
              action cannot be undone.
            </p>
            {deleteMessage && (
              <p
                aria-live="polite"
                className="mt-4 text-sm font-semibold text-rose-700 dark:text-rose-300"
              >
                {deleteMessage}
              </p>
            )}
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                className="min-h-11 rounded-xl border border-slate-300 px-5 py-2.5 font-bold text-slate-800 transition hover:bg-slate-100 focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-slate-500 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:text-slate-100 dark:hover:bg-slate-800 dark:focus-visible:outline-slate-300"
                disabled={isDeleting}
                onClick={() => setIsDeleteOpen(false)}
                type="button"
              >
                Cancel
              </button>
              <button
                className="min-h-11 rounded-xl bg-rose-600 px-5 py-2.5 font-bold text-white transition hover:bg-rose-700 focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-rose-500 disabled:cursor-wait disabled:opacity-60"
                disabled={isDeleting}
                onClick={confirmDelete}
                type="button"
              >
                {isDeleting ? "Deleting…" : "Delete"}
              </button>
            </div>
          </section>
        </div>
      )}

      {isShareOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-slate-950/70 px-4 py-8 backdrop-blur-sm">
          <section
            aria-labelledby={`share-title-${pollId}`}
            aria-modal="true"
            className="relative my-auto w-full max-w-md rounded-3xl border border-slate-200 bg-white p-5 text-slate-900 shadow-2xl dark:border-slate-700 dark:bg-slate-900 dark:text-white sm:p-7"
            role="dialog"
          >
            <button
              aria-label="Close share dialog"
              className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full text-2xl leading-none text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-fuchsia-500 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
              onClick={() => setIsShareOpen(false)}
              type="button"
            >
              <span aria-hidden="true">×</span>
            </button>
            <h2
              className="pr-10 text-2xl font-black tracking-tight"
              id={`share-title-${pollId}`}
            >
              Share your poll
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              Send this link or let guests scan the QR code to vote.
            </p>

            <label
              className="mb-2 mt-5 block text-sm font-bold text-slate-800 dark:text-slate-200"
              htmlFor={`share-link-${pollId}`}
            >
              Poll link
            </label>
            <input
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-3 font-mono text-sm text-slate-900 outline-none focus:border-fuchsia-500 focus:ring-4 focus:ring-fuchsia-500/15 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              id={`share-link-${pollId}`}
              readOnly
              value={shareUrl}
            />
            <button
              className="mt-3 min-h-11 w-full rounded-xl bg-fuchsia-700 px-4 py-2.5 font-bold text-white transition hover:bg-fuchsia-800 focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-fuchsia-500"
              onClick={copyShareUrl}
              type="button"
            >
              Copy
            </button>
            <p
              aria-live="polite"
              className="mt-2 min-h-5 text-center text-sm font-semibold text-emerald-700 dark:text-emerald-300"
            >
              {copyMessage}
            </p>

            <div className="mx-auto mt-3 w-fit rounded-2xl bg-white p-3">
              <QRCodeSVG
                bgColor="#ffffff"
                fgColor="#111827"
                level="M"
                marginSize={3}
                size={224}
                title="QR code for the poll link"
                value={shareUrl}
              />
            </div>
          </section>
        </div>
      )}
    </>
  );
}
