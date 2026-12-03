"use client";
// Sends a password-reset email. The answer is the same whether or not the address has an
// account, so the form can't be used to find out who is registered.
import { useState } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return;
    setState("sending");
    const { error } = await createClient().auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
    });
    // Rate-limit and network errors are worth showing; "user not found" is not reported by Supabase
    setState(error && /rate|network|fetch/i.test(error.message) ? "error" : "sent");
  };

  return (
    <main className="min-h-screen flex items-center justify-center px-4" style={{ background: "var(--beige-100)" }}>
      <div className="w-full max-w-sm bg-white rounded-2xl border border-gray-100 shadow-sm p-7">
        <h1 className="text-xl font-bold text-gray-900 mb-1">Reset your password</h1>
        {state === "sent" ? (
          <p className="text-sm text-gray-600 mt-3">
            If an account uses <strong>{email.trim()}</strong>, we have sent it a link to set a new password.
            The link works once and expires after a short time. Check your spam folder if it doesn&apos;t arrive.
          </p>
        ) : (
          <form onSubmit={submit} className="mt-4 space-y-4" noValidate>
            <p className="text-sm text-gray-500">Enter the email you signed up with and we&apos;ll send you a reset link.</p>
            <div>
              <label htmlFor="fp-email" className="text-xs font-medium text-gray-700 mb-1.5 block">Email</label>
              <input id="fp-email" type="email" autoComplete="email" required value={email}
                onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            {state === "error" && <p role="alert" className="text-red-600 text-xs">We couldn&apos;t send the email just now. Please wait a minute and try again.</p>}
            <button type="submit" disabled={state === "sending"}
              className="w-full py-2.5 rounded-xl text-sm font-semibold text-white flex items-center justify-center gap-2"
              style={{ background: "var(--dark)" }}>
              {state === "sending" && <Loader2 size={15} className="animate-spin" />}Send reset link
            </button>
          </form>
        )}
        <p className="text-xs text-gray-500 mt-5"><Link href="/login" className="text-blue-600 hover:underline">Back to sign in</Link></p>
      </div>
    </main>
  );
}
