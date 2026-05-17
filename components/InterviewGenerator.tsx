"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { APP_NAME } from "@/lib/brand";

const selectClass =
  "w-full rounded-full min-h-12 px-5 bg-dark-200 border border-input text-light-100";

type FormState = {
  role: string;
  level: string;
  type: string;
  techstack: string;
  amount: string;
};

const InterviewGenerator = ({ userId }: { userId: string }) => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState<FormState>({
    role: "Frontend Developer",
    level: "Mid",
    type: "technical",
    techstack: "React, TypeScript, Next.js",
    amount: "5",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("/api/interview/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          amount: Number(form.amount),
          userid: userId,
        }),
      });

      const data = await res.json();
      if (!data.success) {
        toast.error(data.error || "Failed to generate interview");
        return;
      }

      if (data.usedFallback) {
        toast.message("Interview created with sample questions");
      } else {
        toast.success("Interview created!");
      }
      router.push(`/interview/${data.interviewId}`);
    } catch {
      toast.error("Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="card-border w-full max-w-2xl mx-auto"
    >
      <div className="card flex flex-col gap-6 p-8">
        <div className="space-y-1">
          <h3 className="text-primary-100">Create your interview</h3>
          <p className="text-light-400 text-sm">
            {APP_NAME} — set role, stack, and question count.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <Label className="text-light-100 mb-2 block">Job role</Label>
            <Input
              className="!bg-dark-200 !rounded-full !min-h-12 !px-5"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              required
            />
          </div>

          <div>
            <Label className="text-light-100 mb-2 block">Experience level</Label>
            <select
              className={selectClass}
              value={form.level}
              onChange={(e) => setForm({ ...form, level: e.target.value })}
            >
              <option value="Junior">Junior</option>
              <option value="Mid">Mid</option>
              <option value="Senior">Senior</option>
            </select>
          </div>

          <div>
            <Label className="text-light-100 mb-2 block">Interview focus</Label>
            <select
              className={selectClass}
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
            >
              <option value="technical">Technical</option>
              <option value="behavioral">Behavioral</option>
              <option value="mixed">Mixed</option>
            </select>
          </div>

          <div>
            <Label className="text-light-100 mb-2 block">Number of questions</Label>
            <Input
              className="!bg-dark-200 !rounded-full !min-h-12 !px-5"
              type="number"
              min={3}
              max={10}
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              required
            />
          </div>
        </div>

        <div>
          <Label className="text-light-100 mb-2 block">
            Tech stack (comma-separated)
          </Label>
          <Input
            className="!bg-dark-200 !rounded-full !min-h-12 !px-5"
            value={form.techstack}
            onChange={(e) => setForm({ ...form, techstack: e.target.value })}
            placeholder="React, Node.js, PostgreSQL"
            required
          />
        </div>

        <Button type="submit" className="btn-primary w-full" disabled={loading}>
          {loading ? "Generating questions…" : "Generate & Start Interview"}
        </Button>
      </div>
    </form>
  );
};

export default InterviewGenerator;
