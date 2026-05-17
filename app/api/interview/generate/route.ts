import { db } from "@/lib/db";
import { generateInterviewQuestions } from "@/lib/ai/gemini";
import { getRandomInterviewCover } from "@/lib/utils";

export async function POST(request: Request) {
  const { type, role, level, techstack, amount, userid } =
    await request.json();

  try {
    const techString = Array.isArray(techstack)
      ? techstack.join(", ")
      : String(techstack);

    const { questions, usedFallback } = await generateInterviewQuestions({
      type: type || "mixed",
      role: role || "Software Engineer",
      level: level || "Mid",
      techstack: techString,
      amount: Number(amount) || 5,
    });

    const interview = {
      role,
      type,
      level,
      techstack: Array.isArray(techstack)
        ? techstack
        : String(techstack).split(",").map((t: string) => t.trim()),
      questions,
      userId: userid || "demo-user",
      finalized: true,
      coverImage: getRandomInterviewCover(),
      createdAt: new Date().toISOString(),
    };

    const docRef = await db.collection("interviews").add(interview);

    return Response.json({
      success: true,
      interviewId: docRef.id,
      usedFallback,
    });
  } catch (error) {
    console.error("[API] interview/generate:", error);
    return Response.json(
      { success: false, error: "Failed to generate interview" },
      { status: 500 }
    );
  }
}
