import { MessageSquare, Shield } from "lucide-react";
import { Link } from "react-router-dom";
import type { ForumQuestionResponse } from "../../api/types";
import { humanizeEnum } from "../../lib/enums";
import { formatPkt } from "../../lib/pkt";
import { Badge } from "../ui/Badge";
import { Card } from "../ui/Card";

/**
 * Strict D21-30 anonymous masking: when `is_anonymous` is true, renders
 * "Anonymous" ONLY — never renders user_id, user_type, or any role hint.
 */
export function ForumQuestionCard({ question }: { question: ForumQuestionResponse }) {
  const displayAuthor = question.is_anonymous ? "Anonymous" : (question.author_name ?? "Member");
  const answerCount = question.answers?.length ?? 0;

  return (
    <Card className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <Badge tone="neutral">{humanizeEnum(question.category)}</Badge>
        <span className="inline-flex items-center gap-1 text-xs text-ink-2 tabular-nums">
          <MessageSquare className="h-3.5 w-3.5 text-ink-3" aria-hidden="true" />
          {answerCount} {answerCount === 1 ? "answer" : "answers"}
        </span>
      </div>

      <Link
        to={`/forum/${question.id}`}
        className="text-base font-semibold text-ink no-underline hover:text-sage hover:underline"
      >
        {question.title}
      </Link>

      <p className="text-sm text-ink-2 line-clamp-2 max-w-prose">{question.content}</p>

      <div className="flex items-center justify-between gap-2 flex-wrap pt-2 border-t border-line text-xs text-ink-3">
        <span className="inline-flex items-center gap-1.5">
          {question.is_anonymous ? (
            <Shield className="h-3.5 w-3.5 text-sage shrink-0" aria-hidden="true" />
          ) : null}
          <span>{displayAuthor}</span>
        </span>
        <time dateTime={question.created_at} className="tabular-nums">
          {formatPkt(question.created_at)}
        </time>
      </div>
    </Card>
  );
}

