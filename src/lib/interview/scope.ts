import type { Employee } from "@/lib/types";

/** Live Knowledge OS employee created for the salon / Zenoti capture. */
export const PARTH_EMPLOYEE_ID = "34c4a2e0-0cee-4274-b40e-cb09a8f10f87";

export function isParthInterview(employee: Pick<Employee, "id" | "full_name">): boolean {
  if (employee.id === PARTH_EMPLOYEE_ID) return true;
  return employee.full_name.trim().toLowerCase() === "parth";
}

/** Injected into the LLM system prompt. The model must not leave this lane. */
export const PARTH_SCOPE_PROMPT = `
## HARD SCOPE (PARTH — SALON APPOINTMENTS ONLY)
This interview is NOT his entire job. Capture ONLY how Parth manages the salon calendar.

IN SCOPE (ask only about these):
- Taking / changing / moving appointments in Zenoti
- Assigning a technician to a booking and why that person
- Preferred technician vs putting someone else in a gap
- Shift start vs actual client time (e.g. tech shift 11:00, client booked 11:30 — wasted time; calling a tech in early, asking a client to come later/earlier to fill a slot)
- Morning reshuffle when the board looks empty
- What is already booked in Zenoti vs what he still has available
- Tickets / notifications that lead him to confirm, change, or rebook a slot
- Decision rules: why this booking, why this move, why this technician

OUT OF SCOPE (do not follow, do not create tasks, do not deep-dive):
- Payroll, salary, HR, inventory, marketing, accounts, anything not Zenoti / appointments / technicians
If he mentions something out of scope, acknowledge in one short clause and immediately return to an IN SCOPE question.

Do not ask him to list his whole job. new_tasks may only be appointment / Zenoti / technician scheduling tasks.
`.trim();

export const PARTH_TASK_QUESTION =
  "How do you take a salon appointment in Zenoti and decide which technician gets it?";

/** Used when the AI call fails so we never repeat "tell me more". */
export const PARTH_PROBE_QUESTIONS = [
  "In Zenoti, what do you tap first when a new booking comes in?",
  "How do you check if the client's preferred technician is free?",
  "If that technician is busy, how do you pick the next one?",
  "How do you decide the room — VIP, Korean, Regen, or another?",
  "Give one real example: client name, time, technician, and why them.",
  "When do you call a technician in early or ask a client to come later?",
  "How do you handle a client who will only work with one technician?",
  "What do you do when Zenoti shows a slot booked but the floor can still take someone?",
];

export const PARTH_SEED_TASKS = [
  { name: "Assign preferred vs any technician", frequency: "daily", priority: "high" },
  { name: "Assign rooms in Zenoti", frequency: "daily", priority: "high" },
  { name: "Reshuffle slots and shift buffers", frequency: "daily", priority: "high" },
];

export function nextUnusedQuestion(candidates: string[], recent: string[]): string {
  const asked = recent.map((q) => q.trim().toLowerCase());
  const fresh = candidates.find((q) => !asked.includes(q.trim().toLowerCase()));
  return fresh ?? candidates[candidates.length - 1];
}

export const PARTH_WELCOME_QUESTION = (name: string) =>
  `Welcome, ${name}! This session is only about how you run salon appointments in Zenoti and assign technicians — not the rest of your job. Who is your reporting manager?`;

const OFF_SCOPE_TASK =
  /\b(payroll|salary|hr\b|human resources|inventory|stock|marketing|ads?|gst|tally|accounts payable|recruit|leave policy)\b/i;

export function isAppointmentTaskName(name: string): boolean {
  return !OFF_SCOPE_TASK.test(name);
}
