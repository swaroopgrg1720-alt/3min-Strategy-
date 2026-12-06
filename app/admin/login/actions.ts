"use server";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { getUser, isAdminEmail } from "@/lib/auth";
import { sendCode, setNewPassword, verifyCode } from "@/app/login/actions";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { supabaseServer } from "@/lib/supabase/server";
import { isValidEmail, rateLimit, sanitizeText } from "@/lib/security";
import { clear, hit, tooMany } from "@/lib/auth/throttle";
import { passwordProblem } from "@/lib/auth/password";

export interface FormState { error?: string }

async function ip() {
  return (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}

/** Creates the admin account. Only emails listed in ADMIN_EMAILS can ever register here. */
export async function adminSignUp(_: FormState, f: FormData): Promise<FormState> {
  if (!rateLimit(`admin-signup:${await ip()}`, 5, 60_000)) return { error: "Too many attempts. Wait a minute." };
  const email = sanitizeText(f.get("email"), 254).toLowerCase();
  const password = String(f.get("password") ?? "");
  if (!isValidEmail(email)) return { error: "Enter a valid email." };
  if (!isAdminEmail(email)) return { error: "This email is not allowed to create an admin account." };
  const problem = passwordProblem(password, email);
  if (problem) return { error: problem };

  const { error } = await supabaseAdmin().auth.admin.createUser({ email, password, email_confirm: true });
  if (error) return { error: /already|registered|exists/i.test(error.message) ? "Account already exists. Use Sign in." : "Could not create the account." };

  const { error: signInError } = await (await supabaseServer()).auth.signInWithPassword({ email, password });
  if (signInError) return { error: "Account created. Please sign in." };
  await clear(`ad:em:${email}`);
  redirect("/admin");
}

export async function adminSignIn(_: FormState, f: FormData): Promise<FormState> {
  if (!rateLimit(`admin-signin:${await ip()}`, 8, 60_000)) return { error: "Too many attempts. Wait a minute." };
  const email = sanitizeText(f.get("email"), 254).toLowerCase();
  const password = String(f.get("password") ?? "");
  if (await tooMany(`ad:em:${email}`, 5, 900)) return { error: "Too many attempts. Please wait 15 minutes." };
  const { error } = await (await supabaseServer()).auth.signInWithPassword({ email, password });
  if (error || !isAdminEmail(email)) {
    await hit(`ad:em:${email}`);
    if (!error) await (await supabaseServer()).auth.signOut(); // signed in but not an admin
    return { error: "Incorrect email or password." };
  }
  await clear(`ad:em:${email}`);
  redirect("/admin");
}

export interface ResetState { ok: boolean; error?: string }

/** Emails a reset code, for admin accounts only. Any other email gets the same answer and no email. */
export async function adminSendReset(emailRaw: string): Promise<ResetState> {
  const email = sanitizeText(emailRaw, 254).toLowerCase();
  if (!isValidEmail(email)) return { ok: false, error: "Enter a valid email address." };
  if (!isAdminEmail(email)) return { ok: true };
  const r = await sendCode(email, "recovery");
  return r.ok ? { ok: true } : { ok: false, error: r.error };
}

/** Checks the emailed code. Only admin emails can get a session from it. */
export async function adminVerifyReset(emailRaw: string, code: string): Promise<ResetState> {
  const email = sanitizeText(emailRaw, 254).toLowerCase();
  if (!isAdminEmail(email)) return { ok: false, error: "That code is incorrect or has expired." };
  const r = await verifyCode(email, code, "recovery");
  return r.ok ? { ok: true } : { ok: false, error: r.error };
}

/** Saves the new admin password, then opens the admin panel. */
export async function adminSetPassword(password: string): Promise<FormState> {
  const user = await getUser();
  if (!user?.email || !isAdminEmail(user.email)) return { error: "Your reset session expired. Start again with Forgot password." };
  const r = await setNewPassword(password);
  if (!r.ok) return { error: r.error };
  redirect("/admin");
}
