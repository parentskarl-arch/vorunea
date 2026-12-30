/** Session-only handoff of a user's chosen question into the AI Astrologer. */
const KEY = "vorunea_pending_question";

export function queuePendingQuestion(question: string): void {
  try {
    sessionStorage.setItem(KEY, question.trim());
  } catch {
    // Private browsing or disabled storage: the question simply isn't carried over.
  }
}

export function takePendingQuestion(): string | null {
  try {
    const value = sessionStorage.getItem(KEY);
    if (value) sessionStorage.removeItem(KEY);
    return value && value.trim() ? value.trim() : null;
  } catch {
    return null;
  }
}
