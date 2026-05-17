import Link from "next/link";
import Image from "next/image";

import { Button } from "@/components/ui/button";
import InterviewCard from "@/components/InterviewCard";

import { getCurrentUser } from "@/lib/actions/auth.action";
import {
  getInterviewsByUserId,
  getLatestInterviews,
} from "@/lib/actions/general.action";
import { APP_NAME, APP_TAGLINE } from "@/lib/brand";

async function Home() {
  const user = await getCurrentUser();

  const userId = user?.id || "demo-user";

  const [userInterviews, allInterview] = await Promise.all([
    getInterviewsByUserId(userId),
    getLatestInterviews({ userId: userId }),
  ]);

  const hasPastInterviews = userInterviews?.length! > 0;
  const hasUpcomingInterviews = allInterview?.length! > 0;

  return (
    <>
      <section className="card-cta relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-200/10 via-transparent to-transparent pointer-events-none" />
        <div className="flex flex-col gap-6 max-w-lg relative z-10">
          <p className="text-sm font-semibold text-primary-200 uppercase tracking-widest">
            {APP_NAME}
          </p>
          <h2 className="text-4xl sm:text-5xl leading-tight">{APP_TAGLINE}</h2>
          <p className="text-lg text-light-400">
            Generate role-specific questions, practice in a realistic text
            interview, and review AI-powered feedback on your answers.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button asChild className="btn-primary">
              <Link href="/interview">Create Interview</Link>
            </Button>
            {!user && (
              <Button asChild className="btn-secondary">
                <Link href="/sign-up">Sign up free</Link>
              </Button>
            )}
          </div>
        </div>
        <Image
          src="/robot.png"
          alt="AI assistant"
          width={400}
          height={400}
          className="max-sm:hidden relative z-10 drop-shadow-2xl"
        />
      </section>

      <section className="flex flex-col gap-6 mt-8">
        <h2>Your Interviews</h2>

        <div className="interviews-section">
          {hasPastInterviews ? (
            userInterviews?.map((interview) => (
              <InterviewCard
                key={interview.id}
                userId={userId}
                interviewId={interview.id}
                role={interview.role}
                type={interview.type}
                techstack={interview.techstack}
                createdAt={interview.createdAt}
              />
            ))
          ) : (
            <p>You haven&apos;t taken any interviews yet</p>
          )}
        </div>
      </section>

      <section className="flex flex-col gap-6 mt-8">
        <h2>Take Interviews</h2>

        <div className="interviews-section">
          {hasUpcomingInterviews ? (
            allInterview?.map((interview) => (
              <InterviewCard
                key={interview.id}
                userId={userId}
                interviewId={interview.id}
                role={interview.role}
                type={interview.type}
                techstack={interview.techstack}
                createdAt={interview.createdAt}
              />
            ))
          ) : (
            <p>There are no interviews available</p>
          )}
        </div>
      </section>
    </>
  );
}

export default Home;
