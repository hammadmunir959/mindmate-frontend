import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { RotateCcw, Send } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { agentApi } from "../../api/endpoints";
import { streamAgentChat } from "../../api/sse";
import { PatientShell } from "../../components/layout/AppShells";
import { RiskHoldBanner } from "../../components/domain/CrisisPanel";
import { ScreeningDisclaimer } from "../../components/domain/ScreeningDisclaimer";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { ErrorState, SkeletonList } from "../../components/ui/States";
import { ApiError, toSafeErrorMessage } from "../../lib/sanitize";
import { useSafeTitle } from "../../lib/privacy";

interface ChatMessage {
  id: string;
  role: "pia" | "user";
  text: string;
}

const MAX_MESSAGE_LEN = 4000;

function ChatConversation({
  initialSessionId,
  initialMessages,
  initialCompleted,
  initialRiskHold,
  initialRiskReason,
}: {
  initialSessionId: string | null;
  initialMessages: ChatMessage[];
  initialCompleted: boolean;
  initialRiskHold: boolean;
  initialRiskReason?: string;
}) {
  const navigate = useNavigate();
  const [activeSessionId, setActiveSessionId] = useState<string | null>(initialSessionId);
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [draft, setDraft] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [isCompleted, setIsCompleted] = useState(initialCompleted);
  const [riskHold, setRiskHold] = useState<{ active: boolean; reason?: string }>({
    active: initialRiskHold,
    reason: initialRiskReason,
  });
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (riskHold.active) {
      window.scrollTo?.({ top: 0, behavior: "smooth" });
      return;
    }
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isStreaming, riskHold.active]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isStreaming || isCompleted || riskHold.active) return;
    if (trimmed.length > MAX_MESSAGE_LEN) {
      setError(`Messages must be ${MAX_MESSAGE_LEN} characters or fewer.`);
      return;
    }

    setError(null);
    const userMsg: ChatMessage = { id: `u-${Date.now()}`, role: "user", text: trimmed };
    setMessages((prev) => [...prev, userMsg]);
    setDraft("");
    setIsStreaming(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      await streamAgentChat({
        message: trimmed,
        sessionId: activeSessionId,
        signal: controller.signal,
        onEvent: (evt) => {
          if (evt.session_id && evt.session_id !== activeSessionId) {
            setActiveSessionId(evt.session_id);
          }

          if (evt.escalation) {
            setRiskHold({ active: true, reason: evt.escalation.reason });
            if (evt.content) {
              setMessages((prev) => [
                ...prev,
                { id: `p-${Date.now()}`, role: "pia", text: evt.content! },
              ]);
            }
            return;
          }

          if (evt.error) {
            if (evt.status === 409) {
              setError("A response for this session is already in progress. Please wait a moment.");
              setDraft(trimmed);
            } else {
              setError(evt.error);
            }
            return;
          }

          if (evt.content) {
            setMessages((prev) => [
              ...prev,
              { id: `p-${Date.now()}-${prev.length}`, role: "pia", text: evt.content! },
            ]);
          }

          if (evt.is_completed) {
            setIsCompleted(true);
          }
        },
        onDone: () => {
          setIsStreaming(false);
        },
      });
    } catch (err) {
      if ((err as { name?: string })?.name === "AbortError") {
        setIsStreaming(false);
        return;
      }
      if (err instanceof ApiError && err.status === 403 && /consent/i.test(err.safeDetail)) {
        navigate("/patient/consent", { replace: true });
        return;
      }
      setError(toSafeErrorMessage(err, "Connection interrupted. Please try sending again."));
      setDraft(trimmed);
      setIsStreaming(false);
    } finally {
      abortRef.current = null;
      setIsStreaming(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(draft);
  };

  const startFreshSession = () => {
    abortRef.current?.abort();
    setActiveSessionId(null);
    setIsCompleted(false);
    setRiskHold({ active: false });
    setError(null);
    setDraft("");
    setMessages([
      {
        id: "welcome-new",
        role: "pia",
        text: "Welcome back. Whenever you are ready, share what feels most important today.",
      },
    ]);
    navigate("/patient/chat", { replace: true });
  };

  const locked = isCompleted || riskHold.active;

  return (
    <div className="max-w-3xl mx-auto flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h1 className="font-display text-2xl font-semibold text-ink">PIA check-in</h1>
          {activeSessionId ? (
            <Badge tone="neutral" mono>
              {activeSessionId.slice(0, 12)}
            </Badge>
          ) : null}
        </div>
        <Button variant="ghost" size="sm" onClick={startFreshSession}>
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          New check-in
        </Button>
      </div>

      <ScreeningDisclaimer text="PIA is a screening assistant, not a doctor. You can skip any question or reach Crisis Help anytime." />

      {riskHold.active ? <RiskHoldBanner reason={riskHold.reason} /> : null}

      <Card className="flex flex-col gap-3 min-h-[340px]">
        <div className="flex flex-col gap-3" role="log" aria-live="polite" aria-label="Conversation">
          {messages.map((m) => (
            <div
              key={m.id}
              className={
                m.role === "pia"
                  ? "self-start max-w-[88%] rounded-[14px] rounded-ss-sm border border-line bg-surface-sunk px-4 py-3 text-[15px] text-ink whitespace-pre-wrap leading-relaxed"
                  : "self-end max-w-[88%] rounded-[14px] rounded-se-sm border border-sage-line bg-sage-soft px-4 py-3 text-[15px] text-ink whitespace-pre-wrap leading-relaxed"
              }
            >
              <span className="block text-[11px] font-semibold text-ink-3 mb-1">
                {m.role === "pia" ? "PIA" : "You"}
              </span>
              {m.text}
            </div>
          ))}

          {isStreaming ? (
            <div
              className="self-start inline-flex items-center gap-2 rounded-[14px] border border-line bg-surface-sunk px-4 py-3 text-sm text-ink-2"
              role="status"
            >
              <span>PIA is preparing a careful reply</span>
              <span className="inline-flex gap-1" aria-hidden="true">
                <span className="h-1.5 w-1.5 rounded-full bg-sage calm-dot" />
                <span className="h-1.5 w-1.5 rounded-full bg-sage calm-dot calm-dot-2" />
                <span className="h-1.5 w-1.5 rounded-full bg-sage calm-dot calm-dot-3" />
              </span>
            </div>
          ) : null}
          <div ref={endRef} />
        </div>
      </Card>

      {isCompleted && !riskHold.active ? (
        <Card tone="sage" className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-ink">Screening check-in complete</h2>
            <p className="text-sm text-ink-2">
              Your safe summary is saved for specialist review.
            </p>
          </div>
          <Link to="/patient/assessments" className="no-underline">
            <Button variant="primary" size="sm">
              View summary
            </Button>
          </Link>
        </Card>
      ) : null}

      {error ? (
        <p role="alert" className="rounded-[10px] border border-amber-line bg-amber-soft px-3.5 py-2.5 text-sm text-ink">
          {error}
        </p>
      ) : null}

      {!riskHold.active ? (
        <form onSubmit={handleSubmit} className="flex flex-col gap-2.5">
          <label htmlFor="chat-composer" className="sr-only">
            Write your message to PIA
          </label>
          <textarea
            id="chat-composer"
            rows={3}
            maxLength={MAX_MESSAGE_LEN}
            disabled={locked || isStreaming}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void sendMessage(draft);
              }
            }}
            placeholder={
              isCompleted
                ? "This check-in is complete."
                : "Share what feels comfortable (Shift+Enter for new line)..."
            }
            className="w-full rounded-[12px] border border-line-strong bg-surface px-4 py-3 text-[15px] text-ink placeholder:text-ink-3 resize-y disabled:bg-surface-sunk disabled:cursor-not-allowed"
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={locked || isStreaming}
                onClick={() => void sendMessage("I would prefer to skip this question for now.")}
              >
                Skip question
              </Button>
              <span className="text-xs text-ink-3 tabular-nums">
                {draft.length} / {MAX_MESSAGE_LEN}
              </span>
            </div>
            <Button
              type="submit"
              variant="primary"
              disabled={locked || isStreaming || !draft.trim()}
              isLoading={isStreaming}
            >
              <Send className="h-4 w-4 rtl-flip" aria-hidden="true" />
              Send
            </Button>
          </div>
        </form>
      ) : (
        <Card tone="sunk" className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-ink-2">
            Chat input is paused for your safety. Immediate helplines are listed above.
          </p>
          <div className="flex flex-wrap gap-2">
            <Link to="/specialists" className="no-underline">
              <Button variant="primary" size="sm">
                Find a specialist
              </Button>
            </Link>
            <Link to="/patient" className="no-underline">
              <Button variant="secondary" size="sm">
                Return home
              </Button>
            </Link>
          </div>
        </Card>
      )}
    </div>
  );
}

export function ChatPage() {
  useSafeTitle("chat");
  const { sessionId: routeSessionId } = useParams();

  const historyQuery = useQuery({
    queryKey: ["patient", "chat-history", routeSessionId],
    queryFn: () => agentApi.getSessionMessages(routeSessionId!),
    enabled: Boolean(routeSessionId),
  });

  if (routeSessionId && historyQuery.isLoading) {
    return (
      <PatientShell title="Check-in">
        <div className="max-w-3xl mx-auto">
          <SkeletonList rows={3} />
        </div>
      </PatientShell>
    );
  }

  if (routeSessionId && historyQuery.isError) {
    return (
      <PatientShell title="Check-in">
        <div className="max-w-3xl mx-auto">
          <ErrorState
            message={toSafeErrorMessage(historyQuery.error)}
            onRetry={() => historyQuery.refetch()}
          />
        </div>
      </PatientShell>
    );
  }

  const loaded = historyQuery.data;
  const initialMessages: ChatMessage[] =
    loaded && loaded.messages.length > 0
      ? loaded.messages.map((m, i) => ({
          id: `loaded-${i}`,
          role: m.role === "user" ? "user" : "pia",
          text: m.content,
        }))
      : [
          {
            id: "welcome",
            role: "pia",
            text: "Welcome. There is no rush here. What has been weighing on you most recently?",
          },
        ];

  return (
    <PatientShell title="Check-in">
      <ChatConversation
        key={routeSessionId ?? "new"}
        initialSessionId={routeSessionId ?? null}
        initialMessages={initialMessages}
        initialCompleted={Boolean(loaded?.is_completed)}
        initialRiskHold={Boolean(loaded?.risk_hold)}
        initialRiskReason={
          loaded?.risk_hold ? `Session is on active safety pause (${loaded.risk_tier})` : undefined
        }
      />
    </PatientShell>
  );
}
