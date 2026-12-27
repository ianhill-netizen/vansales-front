import { MOBILE_ERROR } from "@/lib/uk-mobile";

/** Turns a refusal from the Dealski lead service into a message that says what the visitor can fix. */
export function leadError(status: number, body: string): { error: string; status: number } {
  let fields: Record<string, unknown> = {};
  try {
    fields = (JSON.parse(body) as { errors?: Record<string, unknown> }).errors ?? {};
  } catch {
    /* not JSON: treated as a fault on our side */
  }
  if (status === 422) {
    if ("mobile" in fields) return { error: MOBILE_ERROR, status: 400 };
    if ("name" in fields) return { error: "Please enter your first and last name.", status: 400 };
  }
  if (status === 429) return { error: "Too many tries. Please wait a minute, then send it again.", status: 429 };
  return { error: "We could not send your details because of a problem on our side. Please try again in a few minutes.", status: 502 };
}
