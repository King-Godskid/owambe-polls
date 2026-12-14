export type PollResult = {
  option_id: number;
  label: string;
  position: number;
  votes: number;
};

export type VoteState = {
  kind: "success" | "already" | "closed" | "error" | "";
  message: string;
  results: PollResult[] | null;
};
