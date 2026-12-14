"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type CreatePollState = {
  message: string;
  success: boolean;
};

export type PollOpenState = {
  message: string;
  success: boolean;
  isOpen?: boolean;
};

export type DeletePollResult = {
  success: boolean;
  message: string;
};

function getPollInput(formData: FormData):
  | { question: string; options: string[] }
  | { error: string } {
  const questionValue = formData.get("question");

  if (typeof questionValue !== "string") {
    return { error: "Enter a question between 1 and 120 characters." };
  }

  const question = questionValue.trim();
  const questionLength = [...question].length;

  if (questionLength < 1 || questionLength > 120) {
    return { error: "The question must be 1 to 120 characters." };
  }

  const options: string[] = [];
  for (const option of formData.getAll("options")) {
    if (typeof option !== "string") {
      return { error: "Each option must be text." };
    }

    const trimmedOption = option.trim();
    if (trimmedOption.length > 0) {
      options.push(trimmedOption);
    }
  }

  if (options.length < 2 || options.length > 6) {
    return { error: "Add between 2 and 6 options." };
  }

  if (options.some((option) => [...option].length > 60)) {
    return { error: "Each option must be 60 characters or fewer." };
  }

  const normalizedOptions = options.map((option) => option.toLowerCase());
  if (new Set(normalizedOptions).size !== normalizedOptions.length) {
    return {
      error: "Options must be different, ignoring uppercase and lowercase.",
    };
  }

  return { question, options };
}

export async function createPoll(
  _previousState: CreatePollState,
  formData: FormData,
): Promise<CreatePollState> {
  const input = getPollInput(formData);
  if ("error" in input) {
    return { message: input.error, success: false };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) {
    console.error("Could not verify poll creator:", userError.message);
    throw new Error("Could not verify your login. Please try again.");
  }
  if (!user) {
    redirect("/login");
  }

  const { data: poll, error: pollError } = await supabase
    .from("polls")
    .insert({ question: input.question })
    .select("id, code")
    .single();

  if (pollError) {
    console.error("Could not create poll:", pollError.message);
    return {
      message: "Could not create the poll. Please try again.",
      success: false,
    };
  }

  const { error: optionsError } = await supabase.from("options").insert(
    input.options.map((label, position) => ({
      poll_id: poll.id,
      label,
      position,
    })),
  );

  if (optionsError) {
    console.error("Could not create poll options:", optionsError.message);
    const { error: cleanupError } = await supabase
      .from("polls")
      .delete()
      .eq("id", poll.id);

    if (cleanupError) {
      console.error("Could not remove incomplete poll:", cleanupError.message);
    }

    return {
      message: "Could not save the poll options. Please try again.",
      success: false,
    };
  }

  revalidatePath("/dashboard");
  return { message: "Poll created", success: true };
}

export async function setPollOpen(
  pollId: number,
  isOpen: boolean,
  _previousState: PollOpenState,
  _formData: FormData,
): Promise<PollOpenState> {
  void _previousState;
  void _formData;

  if (!Number.isSafeInteger(pollId) || pollId < 1 || typeof isOpen !== "boolean") {
    return {
      message: "That poll doesn't exist, or it isn't yours.",
      success: false,
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("polls")
    .update({ is_open: isOpen })
    .eq("id", pollId)
    .select("id");

  if (error) {
    console.error("Could not change poll voting status:", error.message);
    return {
      message: "Could not update voting. Please try again.",
      success: false,
    };
  }

  if (data.length === 0) {
    return {
      message: "That poll doesn't exist, or it isn't yours.",
      success: false,
    };
  }

  revalidatePath("/dashboard");
  return {
    message: isOpen ? "Voting reopened." : "Voting closed.",
    success: true,
    isOpen,
  };
}

export async function deletePoll(pollId: number): Promise<DeletePollResult> {
  if (!Number.isSafeInteger(pollId) || pollId < 1) {
    return {
      message: "That poll doesn't exist, or it isn't yours.",
      success: false,
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) {
    console.error("Could not verify poll owner:", userError.message);
    return {
      message: "Could not verify your login. Please try again.",
      success: false,
    };
  }
  if (!user) {
    return {
      message: "Please log in to delete this poll.",
      success: false,
    };
  }

  const { data, error } = await supabase
    .from("polls")
    .delete()
    .eq("id", pollId)
    .eq("owner_id", user.id)
    .select("id");

  if (error) {
    console.error("Could not delete poll:", error.message);
    return {
      message: "Could not delete the poll. Please try again.",
      success: false,
    };
  }

  if (data.length === 0) {
    return {
      message: "That poll doesn't exist, or it isn't yours.",
      success: false,
    };
  }

  revalidatePath("/dashboard");
  return { message: "Poll deleted.", success: true };
}
