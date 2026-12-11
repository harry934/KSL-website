"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasscodeInput } from "@/components/ui/password-input";
import { Notice, fieldLabel } from "@/components/ui/form-bits";

function secondsLeft(retryAt: string | null) {
  if (!retryAt) return 0;
  const end = Date.parse(retryAt);
  if (!Number.isFinite(end)) return 0;
  return Math.max(0, Math.ceil((end - Date.now()) / 1000));
}

export function AuthenticatorCodeStep({
  intro,
  busy,
  error,
  retryAt,
  onSubmit,
  onBack,
  showRecoveryToggle,
}: {
  intro: string;
  busy: boolean;
  error: string | null;
  retryAt?: string | null;
  onSubmit: (input: { code: string; recoveryCode: string; useRecovery: boolean }) => void | Promise<void>;
  onBack?: () => void;
  showRecoveryToggle?: boolean;
}) {
  const [code, setCode] = useState("");
  const [recoveryCode, setRecoveryCode] = useState("");
  const [useRecovery, setUseRecovery] = useState(false);
  const [tick, setTick] = useState(0);
  const submittedCodeRef = useRef("");

  const lockedSeconds = secondsLeft(retryAt ?? null);
  const locked = lockedSeconds > 0;

  useEffect(() => {
    submittedCodeRef.current = "";
  }, [code]);

  useEffect(() => {
    if (!retryAt || lockedSeconds <= 0) return;
    const timer = window.setInterval(() => setTick((n) => n + 1), 1000);
    return () => window.clearInterval(timer);
  }, [retryAt, lockedSeconds, tick]);

  const submitCode = useCallback(
    (nextCode: string) => {
      if (busy || locked || useRecovery || nextCode.length !== 6) return;
      if (submittedCodeRef.current === nextCode) return;
      submittedCodeRef.current = nextCode;
      void onSubmit({ code: nextCode, recoveryCode, useRecovery: false });
    },
    [busy, locked, onSubmit, recoveryCode, useRecovery],
  );

  const lockMessage =
    lockedSeconds > 0
      ? `Too many failed attempts. Try again in ${Math.floor(lockedSeconds / 60)}:${String(lockedSeconds % 60).padStart(2, "0")}.`
      : null;

  return (
    <div className="space-y-4">
      <p className="text-[13.5px] text-[#5b6775]">{intro}</p>
      {!useRecovery ? (
        <div className="text-center">
          <p className={fieldLabel}>Authenticator code</p>
          <div className="mt-3">
            <PasscodeInput value={code} onChange={setCode} disabled={busy || locked} autoFocus onComplete={submitCode} />
          </div>
        </div>
      ) : (
        <div>
          <label htmlFor="auth-recovery-code" className={fieldLabel}>
            Recovery code
          </label>
          <Input
            id="auth-recovery-code"
            value={recoveryCode}
            onChange={(e) => setRecoveryCode(e.target.value)}
            disabled={busy || locked}
            autoComplete="off"
            autoFocus
          />
        </div>
      )}
      {(lockMessage || error) && <Notice kind="error">{lockMessage || error}</Notice>}
      <Button
        type="button"
        className="w-full"
        disabled={busy || locked || (!useRecovery && code.length !== 6) || (useRecovery && !recoveryCode.trim())}
        onClick={() => {
          if (useRecovery) {
            void onSubmit({ code, recoveryCode, useRecovery });
            return;
          }
          submitCode(code.replace(/\D/g, "").slice(0, 6));
        }}
      >
        {busy ? "Checking…" : "Continue"}
      </Button>
      {showRecoveryToggle && (
        <button
          type="button"
          className="block w-full text-center text-[13.5px] font-semibold text-[#0b1f3a] underline"
          onClick={() => {
            setUseRecovery((value) => !value);
          }}
        >
          {useRecovery ? "Use authenticator code instead" : "Use a recovery code instead"}
        </button>
      )}
      {onBack && (
        <button
          type="button"
          className="block w-full text-center text-[13px] text-[#6b7785] underline"
          onClick={onBack}
        >
          Back
        </button>
      )}
    </div>
  );
}