import { generateObject, generateText } from "ai";
import { google } from "@ai-sdk/google";

import { feedbackSchema } from "@/constants";

const MODEL = "gemini-2.0-flash";

export function hasGeminiKey() {
  return Boolean(process.env.GOOGLE_GENERATIVE_AI_API_KEY?.trim());
}

function getModel() {
  return google(MODEL);
}

const CHAT_FALLBACKS = [
  "Thanks for sharing. Can you elaborate on the measurable impact of that work?",
  "Interesting. What was the hardest technical challenge in that project?",
  "Good point. How did you validate your approach with your team?",
  "Could you walk me through your decision process step by step?",
];

export function getChatFallbackReply(userMessageLength = 0) {
  return CHAT_FALLBACKS[userMessageLength % CHAT_FALLBACKS.length];
}

export async function generateInterviewQuestions(params: {
  type: string;
  role: string;
  level: string;
  techstack: string;
  amount: number;
}): Promise<{ questions: string[]; usedFallback: boolean }> {
  const { type, role, level, techstack, amount } = params;

  if (!hasGeminiKey()) {
    return {
      questions: fallbackQuestions(role, level, techstack, amount),
      usedFallback: true,
    };
  }

  try {
    const { text } = await generateText({
      model: getModel(),
      prompt: `Prepare questions for a job interview.
Role: ${role}
Level: ${level}
Tech stack: ${techstack}
Focus (behavioural vs technical): ${type}
Count: ${amount}
Return ONLY a JSON array of strings, e.g. ["Question 1","Question 2"]
No markdown, slashes, or asterisks.`,
    });

    return {
      questions: parseQuestionsJson(text, role, level, techstack, amount),
      usedFallback: false,
    };
  } catch (error) {
    console.error("[Gemini] generateInterviewQuestions:", error);
    return {
      questions: fallbackQuestions(role, level, techstack, amount),
      usedFallback: true,
    };
  }
}

export async function generateChatReply(params: {
  messages: { role: string; content: string }[];
  questions: string[];
  role: string;
}): Promise<{ reply: string; usedFallback: boolean }> {
  const { messages, questions, role } = params;

  if (!hasGeminiKey()) {
    const lastUser = [...messages].reverse().find((m) => m.role === "user");
    return {
      reply: getChatFallbackReply(lastUser?.content?.length ?? 0),
      usedFallback: true,
    };
  }

  try {
    const questionList = questions.map((q, i) => `${i + 1}. ${q}`).join("\n");

    const { text } = await generateText({
      model: getModel(),
      system: `You are a professional interviewer for a ${role} role.
Ask one question at a time from the list when appropriate, then brief follow-ups.
Keep replies under 80 words, warm and professional.

Questions:
${questionList}`,
      messages: messages.map((m) => ({
        role: m.role === "assistant" ? ("assistant" as const) : ("user" as const),
        content: m.content,
      })),
    });

    return { reply: text.trim(), usedFallback: false };
  } catch (error) {
    console.error("[Gemini] generateChatReply:", error);
    const lastUser = [...messages].reverse().find((m) => m.role === "user");
    return {
      reply: getChatFallbackReply(lastUser?.content?.length ?? 0),
      usedFallback: true,
    };
  }
}

export async function generateFeedbackFromTranscript(
  formattedTranscript: string
): Promise<{ data: FeedbackPayload; usedFallback: boolean }> {
  if (!hasGeminiKey()) {
    return { data: fallbackFeedback(), usedFallback: true };
  }

  try {
    const { object } = await generateObject({
      model: getModel(),
      schema: feedbackSchema,
      prompt: `Analyze this mock interview transcript. Be constructive but honest.

Transcript:
${formattedTranscript}

Score 0-100 in exactly these categories:
- Communication Skills
- Technical Knowledge
- Problem Solving
- Cultural Fit
- Confidence and Clarity`,
      system:
        "You are a professional interviewer. Return structured scores only.",
    });

    return { data: object, usedFallback: false };
  } catch (error) {
    console.error("[Gemini] generateFeedbackFromTranscript:", error);
    return { data: fallbackFeedback(), usedFallback: true };
  }
}

type FeedbackPayload = {
  totalScore: number;
  categoryScores: {
    name:
      | "Communication Skills"
      | "Technical Knowledge"
      | "Problem Solving"
      | "Cultural Fit"
      | "Confidence and Clarity";
    score: number;
    comment: string;
  }[];
  strengths: string[];
  areasForImprovement: string[];
  finalAssessment: string;
};

function parseQuestionsJson(
  raw: string,
  role: string,
  level: string,
  techstack: string,
  amount: number
): string[] {
  const jsonMatch = raw.trim().match(/\[[\s\S]*\]/);
  if (jsonMatch) {
    try {
      const parsed = JSON.parse(jsonMatch[0]);
      if (Array.isArray(parsed) && parsed.every((q) => typeof q === "string")) {
        return parsed.slice(0, amount);
      }
    } catch {
      /* use fallback */
    }
  }
  return fallbackQuestions(role, level, techstack, amount);
}

function fallbackQuestions(
  role: string,
  level: string,
  techstack: string,
  amount: number
): string[] {
  const pool = [
    `Tell me about your experience as a ${role} at the ${level} level.`,
    `Walk me through a challenging project using ${techstack}.`,
    `How do you approach debugging production issues?`,
    `Describe how you collaborate with cross-functional teams.`,
    `What trade-offs did you make in a recent technical decision?`,
    `How do you stay current with tools and best practices?`,
    `Tell me about a time you received critical feedback and what you changed.`,
    `How would you design a scalable solution for a high-traffic feature?`,
  ];
  return pool.slice(0, Math.min(amount, pool.length));
}

function fallbackFeedback(): FeedbackPayload {
  return {
    totalScore: 72,
    categoryScores: [
      {
        name: "Communication Skills",
        score: 75,
        comment: "Responses were clear but could use more structure.",
      },
      {
        name: "Technical Knowledge",
        score: 70,
        comment: "Solid fundamentals; add more depth on trade-offs.",
      },
      {
        name: "Problem Solving",
        score: 68,
        comment: "Good instinct; walk through edge cases more explicitly.",
      },
      {
        name: "Cultural Fit",
        score: 78,
        comment: "Collaborative tone and team-oriented examples.",
      },
      {
        name: "Confidence and Clarity",
        score: 70,
        comment: "Confident delivery; tighten long answers.",
      },
    ],
    strengths: [
      "Clear communication",
      "Relevant examples from past work",
      "Positive and professional tone",
    ],
    areasForImprovement: [
      "Use STAR format for behavioral answers",
      "Go deeper on technical trade-offs",
      "Quantify impact where possible",
    ],
    finalAssessment:
      "Promising performance with room to sharpen technical depth and structured storytelling. Keep practicing with role-specific scenarios.",
  };
}
