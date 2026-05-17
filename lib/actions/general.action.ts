"use server";

import { db } from "@/lib/db";
import { generateFeedbackFromTranscript } from "@/lib/ai/gemini";

// Sample interviews shown on the dashboard
const MOCK_INTERVIEWS: Interview[] = [
  {
    id: "mock-1",
    role: "Senior Frontend Developer",
    level: "Senior",
    type: "technical",
    techstack: ["React", "TypeScript", "Next.js"],
    questions: [
      "Tell us about your experience with React hooks",
      "How do you handle state management in large applications?",
      "Explain the difference between useMemo and useCallback",
    ],
    userId: "demo-user",
    finalized: true,
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "mock-2",
    role: "Full Stack Engineer",
    level: "Mid",
    type: "behavioral",
    techstack: ["Node.js", "PostgreSQL", "React"],
    questions: [
      "Describe a challenging project you worked on",
      "How do you handle code reviews?",
      "Tell us about your team collaboration experience",
    ],
    userId: "other-user",
    finalized: true,
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "mock-3",
    role: "Data Engineer",
    level: "Senior",
    type: "technical",
    techstack: ["Python", "Spark", "SQL"],
    questions: [
      "How do you optimize data pipelines?",
      "Explain your approach to handling data quality",
      "What's your experience with distributed systems?",
    ],
    userId: "demo-user",
    finalized: true,
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

// Mock sample feedback
const MOCK_FEEDBACK: Feedback = {
  id: "mock-feedback-1",
  interviewId: "mock-1",
  totalScore: 82,
  categoryScores: [
    {
      name: "Communication Skills",
      score: 85,
      comment: "Clear and articulate",
    },
    { name: "Technical Knowledge", score: 80, comment: "Strong fundamentals" },
    { name: "Problem Solving", score: 78, comment: "Good approach" },
    { name: "Cultural Fit", score: 85, comment: "Excellent fit" },
    { name: "Confidence and Clarity", score: 83, comment: "Well-spoken" },
  ],
  strengths: [
    "Strong technical knowledge",
    "Excellent communication",
    "Good problem-solving skills",
  ],
  areasForImprovement: [
    "Could provide more detailed examples",
    "Consider discussing edge cases more thoroughly",
  ],
  finalAssessment:
    "Strong candidate with solid technical skills and great communication. Would be a great fit for the team.",
  createdAt: new Date().toISOString(),
};

export async function createFeedback(params: CreateFeedbackParams) {
  const { interviewId, userId, transcript, feedbackId } = params;

  try {
    const formattedTranscript = transcript
      .map(
        (sentence: { role: string; content: string }) =>
          `- ${sentence.role}: ${sentence.content}\n`
      )
      .join("");

    const { data: object } =
      await generateFeedbackFromTranscript(formattedTranscript);

    const feedback = {
      interviewId: interviewId,
      userId: userId,
      totalScore: object.totalScore,
      categoryScores: object.categoryScores,
      strengths: object.strengths,
      areasForImprovement: object.areasForImprovement,
      finalAssessment: object.finalAssessment,
      createdAt: new Date().toISOString(),
    };

    let feedbackRef;

    if (feedbackId) {
      feedbackRef = db.collection("feedback").doc(feedbackId);
    } else {
      feedbackRef = db.collection("feedback").doc();
    }

    await feedbackRef.set(feedback);

    return { success: true, feedbackId: feedbackRef.id || feedbackId };
  } catch (error) {
    console.error("Error saving feedback:", error);
    return { success: false };
  }
}

export async function getInterviewById(id: string): Promise<Interview | null> {
  try {
    // Check mock data first
    const mockInterview = MOCK_INTERVIEWS.find((i) => i.id === id);
    if (mockInterview) return mockInterview;

    // Try to get from database
    const doc = await db.collection("interviews").doc(id).get();
    if (!doc.exists) return null;
    const data = doc.data();
    return { id: doc.id, ...data } as Interview;
  } catch (error) {
    console.error("Error fetching interview:", error);
    return null;
  }
}

export async function getFeedbackByInterviewId(
  params: GetFeedbackByInterviewIdParams
): Promise<Feedback | null> {
  const { interviewId, userId } = params;

  try {
    // Check mock feedback first
    if (
      interviewId === MOCK_FEEDBACK.interviewId &&
      userId === MOCK_INTERVIEWS[0].userId
    ) {
      return MOCK_FEEDBACK;
    }

    // Try to get from database
    const querySnapshot = await db
      .collection("feedback")
      .where("interviewId", "==", interviewId)
      .where("userId", "==", userId)
      .limit(1)
      .get();

    if (querySnapshot.empty) return null;

    const feedbackDoc = querySnapshot.docs[0];
    return { id: feedbackDoc.id, ...feedbackDoc.data() } as Feedback;
  } catch (error) {
    console.error("Error fetching feedback:", error);
    return null;
  }
}

export async function getLatestInterviews(
  params: GetLatestInterviewsParams
): Promise<Interview[] | null> {
  const { userId, limit = 20 } = params;

  try {
    // Return mock interviews from other users
    const mockResults = MOCK_INTERVIEWS.filter(
      (i) => i.finalized && i.userId !== userId
    ).slice(0, limit);

    // Try to get from database and combine
    try {
      const interviews = await db
        .collection("interviews")
        .orderBy("createdAt", "desc")
        .where("finalized", "==", true)
        .where("userId", "!=", userId)
        .limit(limit)
        .get();

      const dbResults = interviews.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Interview[];

      return [...mockResults, ...dbResults].slice(0, limit);
    } catch (error) {
      // If database query fails, just return mock data
      return mockResults;
    }
  } catch (error) {
    console.error("Error fetching latest interviews:", error);
    return [];
  }
}

export async function getInterviewsByUserId(
  userId: string
): Promise<Interview[] | null> {
  try {
    // Return mock interviews for demo user
    if (userId === "demo-user") {
      const mockResults = MOCK_INTERVIEWS.filter((i) => i.userId === userId);
      return mockResults;
    }

    // Try to get from database
    const interviews = await db
      .collection("interviews")
      .where("userId", "==", userId)
      .orderBy("createdAt", "desc")
      .get();

    return interviews.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Interview[];
  } catch (error) {
    console.error("Error fetching user interviews:", error);
    return [];
  }
}
