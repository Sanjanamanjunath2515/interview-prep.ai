"use client";

import TextInterview from "@/components/TextInterview";

/** Routes interview UI to the text-based Gemini chat experience. */
const Agent = ({
  userName,
  userId,
  interviewId,
  feedbackId,
  questions,
  role = "Software Engineer",
}: AgentProps & { role?: string }) => {
  if (!interviewId || !userId || !questions?.length) {
    return (
      <p className="text-center text-light-400 text-sm max-w-md mx-auto">
        Open an interview from the dashboard or create a new one first.
      </p>
    );
  }

  return (
    <TextInterview
      userName={userName}
      userId={userId}
      interviewId={interviewId}
      feedbackId={feedbackId}
      role={role}
      questions={questions}
    />
  );
};

export default Agent;
