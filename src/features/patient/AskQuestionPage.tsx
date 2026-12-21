import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Shield } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { forumApi } from "../../api/endpoints";
import type { ForumCategory } from "../../api/types";
import { PatientShell } from "../../components/layout/AppShells";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Input, Select, Textarea } from "../../components/ui/Field";
import { Toggle } from "../../components/ui/Toggle";
import { FORUM_CATEGORIES, humanizeEnum } from "../../lib/enums";
import { useSafeTitle } from "../../lib/privacy";
import { toSafeErrorMessage } from "../../lib/sanitize";

export function AskQuestionPage() {
  useSafeTitle("askForum");
  const navigate = useNavigate();

  const [category, setCategory] = useState<ForumCategory>("general");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: () =>
      forumApi.createQuestion({
        category,
        title: title.trim(),
        content: content.trim(),
        is_anonymous: isAnonymous,
      }),
    onSuccess: (created) => {
      navigate(`/forum/${created.id}`);
    },
    onError: (err) => setError(toSafeErrorMessage(err)),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (title.trim().length < 5) {
      setError("Title must be at least 5 characters.");
      return;
    }
    if (content.trim().length < 10) {
      setError("Please share at least 10 characters in your question.");
      return;
    }
    mutation.mutate();
  };

  return (
    <PatientShell title="Ask question">
      <div className="max-w-2xl flex flex-col gap-6">
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-3xl font-semibold text-ink">Ask the community</h1>
          <p className="text-sm text-ink-2">
            Verified specialists respond with supportive, non-diagnostic guidance.
          </p>
        </div>

        <Card padding="lg">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
            {error ? (
              <p role="alert" className="rounded-[10px] border border-crisis-line bg-crisis-soft px-3.5 py-2.5 text-sm text-crisis">
                {error}
              </p>
            ) : null}

            <Select
              label="Category"
              value={category}
              onChange={(e) => setCategory(e.target.value as ForumCategory)}
            >
              {FORUM_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {humanizeEnum(c)}
                </option>
              ))}
            </Select>

            <Input
              label="Question title"
              required
              minLength={5}
              maxLength={500}
              placeholder="Short, clear title for your question"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />

            <Textarea
              label="Details"
              required
              rows={5}
              hint="For privacy, avoid sharing full names, phone numbers, CNIC, or addresses."
              placeholder="Describe what you would like perspective on..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />

            <div className="rounded-[12px] border border-line bg-surface-sunk/70 p-4 flex flex-col gap-3">
              <Toggle
                checked={isAnonymous}
                onChange={setIsAnonymous}
                label="Post anonymously"
                description="Hides your name, user ID, and account role from everyone in the forum."
              />
              <p className="inline-flex items-center gap-1.5 text-xs text-ink-2">
                <Shield className="h-3.5 w-3.5 text-sage shrink-0" aria-hidden="true" />
                {isAnonymous
                  ? "Public preview: Posted by Anonymous (zero account hints shown)."
                  : "Public preview: Posted under your account name."}
              </p>
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              <Button type="submit" variant="primary" isLoading={mutation.isPending}>
                Publish question
              </Button>
              <Button variant="secondary" onClick={() => navigate("/forum")}>
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </PatientShell>
  );
}

