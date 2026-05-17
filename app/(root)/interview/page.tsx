import InterviewGenerator from "@/components/InterviewGenerator";
import { getCurrentUser } from "@/lib/actions/auth.action";
import { APP_NAME } from "@/lib/brand";

const Page = async () => {
  const user = await getCurrentUser();
  const userId = user?.id || "demo-user";
  const userName = user?.name || "Guest";

  return (
    <section className="flex flex-col gap-8">
      <div className="text-center sm:text-left space-y-2">
        <p className="text-sm font-medium text-primary-200 uppercase tracking-wider">
          {APP_NAME}
        </p>
        <h2>Generate a custom interview</h2>
        <p className="text-light-400 max-w-xl">
          Hi {userName}! Configure your target role and tech stack. Questions are
          generated with Gemini when an API key is set in{" "}
          <code className="text-primary-200">.env.local</code>.
        </p>
      </div>

      <InterviewGenerator userId={userId} />
    </section>
  );
};

export default Page;
