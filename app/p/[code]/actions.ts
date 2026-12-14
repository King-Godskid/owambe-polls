"use server";

import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import type { PollResult, VoteState } from "./types";

const emptyState: VoteState = { kind: "", message: "", results: null };
const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

async function getResults(
  supabase: Awaited<ReturnType<typeof createClient>>,
  pollId: number,
): Promise<PollResult[]> {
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

export async function vote(
  _previousState: VoteState,
  formData: FormData,
): Promise<VoteState> {
  const codeValue = formData.get("code");
  const optionId = formData.get("optionId");

  if (
    typeof codeValue !== "string" ||
    codeValue.length === 0 ||
    codeValue.length > 64 ||
    typeof optionId !== "string" ||
    !/^\d+$/.test(optionId)
  ) {
    return {
      ...emptyState,
      kind: "error",
      message: "That vote doesn't look valid. Please try again.",
    };
  }

  const supabase = await createClient();
  const { data: poll, error: pollError } = await supabase
    .from("polls")
    .select("id")
    .eq("code", codeValue)
    .maybeSingle();

  if (pollError) {
    console.error("Could not load poll for voting:", pollError.message);
    throw new Error("Could not load this poll. Please try again.");
  }
  if (!poll) {
    return {
      ...emptyState,
      kind: "error",
      message: "This poll could not be found.",
    };
  }

  const { data: option, error: optionError } = await supabase
    .from("options")
    .select("id")
    .eq("id", optionId)
    .eq("poll_id", poll.id)
    .maybeSingle();

  if (optionError) {
    console.error("Could not verify poll option:", optionError.message);
    throw new Error("Could not verify that option. Please try again.");
  }
  if (!option) {
    return {
      ...emptyState,
      kind: "error",
      message: "Choose an option from this poll.",
    };
  }

  const cookieStore = await cookies();
  const storedVoterId = cookieStore.get("voter_id")?.value;
  const voterId =
    storedVoterId && uuidPattern.test(storedVoterId)
      ? storedVoterId
      : randomUUID();

  if (voterId !== storedVoterId) {
    cookieStore.set("voter_id", voterId, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 365,
      path: "/",
    });
  }

  const { data: previousVote, error: previousVoteError } = await supabase
    .from("votes")
    .select("id")
    .eq("poll_id", poll.id)
    .eq("voter_id", voterId)
    .maybeSingle();

  if (previousVoteError) {
    console.error("Could not check previous vote:", previousVoteError.message);
    throw new Error("Could not check your vote. Please try again.");
  }

  if (previousVote) {
    return {
      kind: "already",
      message: "You've already voted on this poll.",
      results: await getResults(supabase, poll.id),
    };
  }

  const { error: insertError } = await supabase.from("votes").insert({
    poll_id: poll.id,
    option_id: option.id,
    voter_id: voterId,
  });

  if (insertError?.code === "23505") {
    return {
      kind: "already",
      message: "You've already voted on this poll.",
      results: await getResults(supabase, poll.id),
    };
  }

  if (insertError?.code === "42501") {
    return {
      kind: "closed",
      message: "This poll is closed.",
      results: await getResults(supabase, poll.id),
    };
  }

  if (insertError) {
    console.error("Could not record vote:", insertError.message);
    return {
      ...emptyState,
      kind: "error",
      message: "Your vote couldn't be recorded. Please try again.",
    };
  }

  return {
    kind: "success",
    message: "Your vote is in! Let the celebration begin!",
    results: await getResults(supabase, poll.id),
  };
}
