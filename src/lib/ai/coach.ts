import { siteConfig } from "@/config/site";
import { countFillers, wordsPerMinute } from "./metrics";

/** Mirrors english-fluency-ai's EvaluateRequest / Evaluation. */
export interface CoachAnswer {
  question: string;
  sampleAnswer?: string;
  hints?: string[];
  transcript: string;
  durationSec: number;
  allottedSec: number;
}

export interface RubricItem {
  score: number;
  comment: string;
}

export interface Evaluation {
  overallScore: number;
  readiness: "needs_practice" | "getting_there" | "interview_ready";
  summary: string;
  summaryBn: string;
  rubric: Record<"content" | "structure" | "grammar" | "vocabulary" | "fluency" | "professionalism", RubricItem>;
  answers: {
    index: number;
    score: number;
    whatWorked: string;
    improve: string;
    improveBn: string;
    corrections: { original: string; corrected: string; whyBn: string }[];
    betterAnswer: string;
  }[];
  strengths: string[];
  topImprovements: { title: string; detail: string; detailBn: string }[];
  phrasesToLearn: { en: string; bn: string }[];
  nextStep: string;
  remainingToday: number;
}

export class CoachError extends Error {
  constructor(
    message: string,
    readonly code: string,
  ) {
    super(message);
    this.name = "CoachError";
  }
}

export const coachConfigured = () => !!siteConfig.aiUrl;

export async function requestEvaluation(input: {
  rehearsal: { id: string; title: string; missionId?: string; partnerRole?: string };
  level?: string;
  answers: CoachAnswer[];
  token: string | null;
}): Promise<Evaluation> {
  if (!siteConfig.aiUrl) throw new CoachError("AI feedback isn't switched on for this app yet.", "NOT_CONFIGURED");
  let response: Response;
  try {
    response = await fetch(`${siteConfig.aiUrl.replace(/\/$/, "")}/v1/rehearsals/evaluate`, {
      method: "POST",
      headers: { "content-type": "application/json", ...(input.token ? { authorization: `Bearer ${input.token}` } : {}) },
      body: JSON.stringify({
        rehearsal: input.rehearsal,
        learner: input.level ? { level: input.level } : {},
        answers: input.answers.map((answer) => ({
          ...answer,
          transcript: answer.transcript.trim(),
          durationSec: Math.round(answer.durationSec),
          wordsPerMinute: wordsPerMinute(answer.transcript, answer.durationSec),
          fillerCount: countFillers(answer.transcript),
        })),
      }),
    });
  } catch {
    throw new CoachError("Can't reach the AI coach. Check your connection and try again.", "NETWORK");
  }
  const body = (await response.json().catch(() => null)) as
    | { success: true; data: Evaluation }
    | { success: false; code: string; message: string }
    | null;
  if (!response.ok || !body || !body.success) {
    const error = body && !body.success ? body : null;
    throw new CoachError(error?.message ?? `The review didn't finish (${response.status}). Try again.`, error?.code ?? "UNKNOWN");
  }
  return body.data;
}
