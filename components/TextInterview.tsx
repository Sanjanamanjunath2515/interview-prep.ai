"use client";

import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import { createFeedback } from "@/lib/actions/general.action";
import { APP_NAME } from "@/lib/brand";

type Message = { role: "user" | "assistant"; content: string };

const TextInterview = ({
  userName,
  userId,
  interviewId,
  feedbackId,
  role,
  questions,
}: {
  userName: string;
  userId: string;
  interviewId: string;
  feedbackId?: string;
  role: string;
  questions: string[];
}) => {
  const router = useRouter();
  const [started, setStarted] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [finishing, setFinishing] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);

  const startInterview = () => {
    const opener =
      questions[0] ||
      `Hello ${userName}! Tell me about your background for this ${role} role.`;
    setMessages([{ role: "assistant", content: opener }]);
    setStarted(true);
  };

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMsg: Message = { role: "user", content: input.trim() };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/interview/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages, questions, role }),
      });
      const data = await res.json();

      if (data.usedFallback) {
        toast.message("Using built-in reply (AI service unavailable)");
      }

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.reply || "Tell me more about that experience.",
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Thanks for sharing. Could you give a more specific example?",
        },
      ]);
      toast.error("Network error — showing a fallback reply.");
    } finally {
      setLoading(false);
    }
  };

  const endInterview = async () => {
    if (messages.filter((m) => m.role === "user").length < 1) {
      toast.error("Answer at least one question before finishing.");
      return;
    }
    setFinishing(true);

    const { success } = await createFeedback({
      interviewId,
      userId,
      transcript: messages.map((m) => ({ role: m.role, content: m.content })),
      feedbackId,
    });

    if (success) {
      router.push(`/interview/${interviewId}/feedback`);
    } else {
      toast.error("Could not save feedback.");
      setFinishing(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 sm:gap-8 w-full max-w-3xl mx-auto">
      <div className="call-view">
        <div className="card-interviewer">
          <div className="avatar">
            <Image
              src="/ai-avatar.png"
              alt="AI interviewer"
              width={65}
              height={54}
              className="object-cover"
              priority
            />
            {loading && <span className="animate-speak" />}
          </div>
          <h3>AI Interviewer</h3>
          <p className="text-xs sm:text-sm text-light-400 mt-1">{APP_NAME}</p>
        </div>

        <div className="card-border max-md:flex max-md:basis-auto max-md:w-full">
          <div className="card-content">
            <Image
              src="/user-avatar.png"
              alt="You"
              width={120}
              height={120}
              className="rounded-full object-cover size-20 sm:size-[120px]"
            />
            <h3 className="text-base sm:text-lg">{userName}</h3>
          </div>
        </div>
      </div>

      {started && messages.length > 0 && (
        <div
          className="rounded-2xl border border-light-800/50 bg-dark-200/40 p-4 max-h-64 overflow-y-auto space-y-3"
          aria-live="polite"
        >
          {messages.map((m, i) => (
            <MessageBubble key={i} role={m.role} content={m.content} />
          ))}
          {loading && (
            <p className="text-sm text-light-400 animate-pulse">Thinking…</p>
          )}
        </div>
      )}

      {started ? (
        <div className="flex flex-col gap-3 w-full">
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              className="flex-1 rounded-full min-h-12 px-5 bg-dark-200 border border-input text-light-100 text-sm sm:text-base"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) =>
                e.key === "Enter" && !e.shiftKey && sendMessage()
              }
              placeholder="Type your answer…"
              disabled={loading || finishing}
            />
            <button
              type="button"
              className="btn-call min-h-12 sm:min-w-28"
              onClick={sendMessage}
              disabled={loading || finishing}
            >
              Send
            </button>
          </div>
          <button
            type="button"
            className="btn-disconnect w-full sm:w-auto sm:mx-auto"
            onClick={endInterview}
            disabled={finishing}
          >
            {finishing ? "Generating feedback…" : "End & Get Feedback"}
          </button>
        </div>
      ) : (
        <button
          type="button"
          className="btn-call w-full sm:w-auto mx-auto block"
          onClick={startInterview}
        >
          Start Interview
        </button>
      )}
    </div>
  );
};

function MessageBubble({
  role,
  content,
}: {
  role: "user" | "assistant";
  content: string;
}) {
  return (
    <div
      className={cn(
        "text-sm sm:text-base rounded-xl px-4 py-2 max-w-[90%]",
        role === "user"
          ? "ml-auto bg-primary-200/20 text-primary-100"
          : "mr-auto bg-dark-300 text-light-100"
      )}
    >
      <span className="text-xs text-light-400 block mb-0.5">
        {role === "user" ? "You" : "Interviewer"}
      </span>
      {content}
    </div>
  );
}

export default TextInterview;
