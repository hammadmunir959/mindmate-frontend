import { forwardRef, useId, useState, type InputHTMLAttributes } from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "../../lib/cn";
import { FieldWrap } from "./Field";

interface OtpInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: string;
  hint?: string;
  error?: string;
}

/**
 * Masked OTP / secret key input (never leaves codes visible by default).
 */
export const OtpInput = forwardRef<HTMLInputElement, OtpInputProps>(function OtpInput(
  { label, hint, error, id, required, className, ...props },
  ref,
) {
  const [revealed, setRevealed] = useState(false);
  const autoId = useId();
  const fieldId = id ?? autoId;

  return (
    <FieldWrap label={label} htmlFor={fieldId} hint={hint} error={error} required={required}>
      <div className="relative flex items-center">
        <input
          ref={ref}
          id={fieldId}
          type={revealed ? "text" : "password"}
          autoComplete="one-time-code"
          inputMode="text"
          spellCheck={false}
          required={required}
          aria-invalid={error ? true : undefined}
          className={cn(
            "w-full min-h-11 rounded-[10px] border border-line-strong bg-surface ps-3.5 pe-12 py-2 font-mono text-base tracking-[0.18em] text-ink placeholder:tracking-normal placeholder:font-sans placeholder:text-ink-3",
            error && "border-crisis",
            className,
          )}
          {...props}
        />
        <button
          type="button"
          onClick={() => setRevealed((v) => !v)}
          aria-label={revealed ? "Hide code" : "Show code"}
          className="absolute end-1.5 inline-flex h-9 w-9 items-center justify-center rounded-[8px] text-ink-2 hover:bg-surface-sunk cursor-pointer"
        >
          {revealed ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
    </FieldWrap>
  );
});

