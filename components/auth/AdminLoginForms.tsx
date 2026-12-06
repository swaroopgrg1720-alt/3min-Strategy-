"use client";
import { useActionState, useState, useTransition } from "react";
import {
  adminSendReset, adminSetPassword, adminSignIn, adminSignUp, adminVerifyReset, type FormState,
} from "@/app/admin/login/actions";
import { PASSWORD_RULES, passwordProblem } from "@/lib/auth/password";

const input = "mt-2 w-full rounded-xl border border-line bg-bg px-4 py-3 text-sm focus:border-accent/60";
const link = "text-sm font-medium text-accent hover:underline";

type Step = "signin" | "signup" | "forgot" | "code" | "newpw";

export function AdminLoginForms() {
  const [step, setStep] = useState<Step>("signin");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [busy, startTransition] = useTransition();
  const [signInState, signInAction, signInPending] = useActionState<FormState, FormData>(adminSignIn, {});
  const [signUpState, signUpAction, signUpPending] = useActionState<FormState, FormData>(adminSignUp, {});

  const go = (s: Step) => { setStep(s); setError(""); setNote(""); };

  function sendCodeNow(e?: React.FormEvent) {
    e?.preventDefault();
    setError(""); setNote("");
    startTransition(async () => {
      const r = await adminSendReset(email);
      if (!r.ok) { setError(r.error ?? "Could not send the code."); return; }
      setNote(`If ${email.trim()} is an admin account, we have emailed a 6-digit code. Check spam too.`);
      setStep("code");
    });
  }

  function verifyNow(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    startTransition(async () => {
      const r = await adminVerifyReset(email, code);
      if (!r.ok) { setError(r.error ?? "That code is incorrect or has expired."); return; }
      setNote(""); setStep("newpw");
    });
  }

  function setPasswordNow(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (pw !== pw2) { setError("The two passwords do not match."); return; }
    const problem = passwordProblem(pw, email);
    if (problem) { setError(problem); return; }
    startTransition(async () => {
      const r = await adminSetPassword(pw);
      if (r?.error) setError(r.error); // on success the server redirects to /admin
    });
  }

  const tabs = step === "signin" || step === "signup";
  const signup = step === "signup";

  return (
    <>
      {tabs && (
        <div className="mt-6 grid grid-cols-2 gap-2" role="tablist">
          <button type="button" role="tab" aria-selected={!signup} onClick={() => go("signin")} className={`btn !py-2 ${!signup ? "btn-primary" : "btn-ghost"}`}>Sign in</button>
          <button type="button" role="tab" aria-selected={signup} onClick={() => go("signup")} className={`btn !py-2 ${signup ? "btn-primary" : "btn-ghost"}`}>Create admin account</button>
        </div>
      )}

      {step === "signin" && (
        <form action={signInAction} className="mt-5 space-y-4" key="signin">
          <label className="block text-sm font-medium">Email
            <input name="email" type="email" required autoComplete="email" className={input} value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label className="block text-sm font-medium">Password
            <input name="password" type="password" required autoComplete="current-password" className={input} />
          </label>
          <div className="text-right"><button type="button" className={link} onClick={() => go("forgot")}>Forgot password?</button></div>
          <button className="btn btn-primary w-full disabled:opacity-60" disabled={signInPending}>{signInPending ? "Please wait…" : "Sign in"}</button>
          {signInState.error && <p role="alert" className="text-sm text-red-400">{signInState.error}</p>}
        </form>
      )}

      {signup && (
        <form action={signUpAction} className="mt-5 space-y-4" key="signup">
          <label className="block text-sm font-medium">Email
            <input name="email" type="email" required autoComplete="email" className={input} />
          </label>
          <label className="block text-sm font-medium">Password
            <input name="password" type="password" required minLength={12} autoComplete="new-password" className={input} />
          </label>
          <p className="text-xs text-muted">At least 12 characters with upper and lower case, a number and a symbol. Only the email set in ADMIN_EMAILS can register.</p>
          <button className="btn btn-primary w-full disabled:opacity-60" disabled={signUpPending}>{signUpPending ? "Please wait…" : "Create account"}</button>
          {signUpState.error && <p role="alert" className="text-sm text-red-400">{signUpState.error}</p>}
        </form>
      )}

      {step === "forgot" && (
        <form onSubmit={sendCodeNow} className="mt-5 space-y-4">
          <p className="text-sm text-muted">Enter your admin email. We send a 6-digit code to confirm it is you.</p>
          <label className="block text-sm font-medium">Email
            <input type="email" required autoComplete="email" className={input} value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <button className="btn btn-primary w-full disabled:opacity-60" disabled={busy}>{busy ? "Sending…" : "Email me a code"}</button>
          <div className="text-center"><button type="button" className={link} onClick={() => go("signin")}>Back to sign in</button></div>
          {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
        </form>
      )}

      {step === "code" && (
        <form onSubmit={verifyNow} className="mt-5 space-y-4">
          {note && <p className="text-sm text-muted">{note}</p>}
          <label className="block text-sm font-medium">6-digit code
            <input inputMode="numeric" autoComplete="one-time-code" maxLength={10} required className={`${input} tracking-[0.3em]`} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} />
          </label>
          <button className="btn btn-primary w-full disabled:opacity-60" disabled={busy || code.length < 6}>{busy ? "Checking…" : "Continue"}</button>
          <div className="flex items-center justify-between text-sm">
            <button type="button" className={link} onClick={() => sendCodeNow()} disabled={busy}>Send a new code</button>
            <button type="button" className={link} onClick={() => go("forgot")}>Change email</button>
          </div>
          {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
        </form>
      )}

      {step === "newpw" && (
        <form onSubmit={setPasswordNow} className="mt-5 space-y-4">
          <p className="text-sm text-muted">Choose a new admin password.</p>
          <label className="block text-sm font-medium">New password
            <input type="password" required autoComplete="new-password" className={input} value={pw} onChange={(e) => setPw(e.target.value)} />
          </label>
          <label className="block text-sm font-medium">Repeat new password
            <input type="password" required autoComplete="new-password" className={input} value={pw2} onChange={(e) => setPw2(e.target.value)} />
          </label>
          <ul className="space-y-1 text-xs text-muted">
            {PASSWORD_RULES.map((r) => <li key={r.id} className={r.test(pw) ? "text-accent" : ""}>{r.test(pw) ? "✓" : "•"} {r.label}</li>)}
          </ul>
          <button className="btn btn-primary w-full disabled:opacity-60" disabled={busy}>{busy ? "Saving…" : "Save and open admin"}</button>
          {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
        </form>
      )}
    </>
  );
}
