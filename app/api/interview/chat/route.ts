import { generateChatReply } from "@/lib/ai/gemini";

export async function POST(request: Request) {
  try {
    const { messages, questions, role } = await request.json();

    const { reply, usedFallback } = await generateChatReply({
      messages,
      questions: questions ?? [],
      role: role ?? "Software Engineer",
    });

    return Response.json({ reply, usedFallback });
  } catch (error) {
    console.error("[API] interview/chat:", error);
    return Response.json({
      reply:
        "Thanks for your answer. Could you share one more concrete example from your experience?",
      usedFallback: true,
    });
  }
}
