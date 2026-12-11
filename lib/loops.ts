import "server-only";
import { LoopsClient } from "loops";

export function loops() {
  const apiKey = process.env.LOOPS_API_KEY;
  if (!apiKey) throw new Error("Configure LOOPS_API_KEY on the server.");
  return new LoopsClient(apiKey);
}
