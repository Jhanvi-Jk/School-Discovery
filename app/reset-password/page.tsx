"use client";
// Reached from the reset email: /auth/callback signs the visitor in, then sends them here.
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [hasSession, setHasSession] = useState<boolean | null>(null);
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    createClient().auth.getUser().then(({ data }) => setHasSession(!!data.user)).catch(() => setHasSession(false));
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    if (pw.length < 8) return setErr("Use at least 8 characters.");
    if (pw !== pw2) return setErr("The two passwords don't match.");
    setSaving(true);
    const { error } = await createClient().auth.updateUser({ password: pw });
    setSaving(false);
    if (error) return setErr("We couldn't update your password. The link may have expired — request a new one.");
    router.replace("/dashboard");
  };

  const input = "w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500";
  return (
    <main className="min-h-screen flex items-center justify-center px-4" style={{ background: "var(--beige-100)" }}>
      <div className="w-full max-w-sm bg-white rounded-2xl border border-gray-100 shadow-sm p-7">
        <h1 className="text-xl font-bold text-gray-900 mb-1">Set a new password</h1>
        {hasSession === false ? (
          <p className="text-sm text-gray-600 mt-3">
            This reset link has expired or was already used.{" "}
            <Link href="/forgot-password" className="text-blue-600 hover:underline">Request a new link</Link>.
          </p>
        ) : (
          <form onSubmit={submit} className="mt-4 space-y-4" noValidate>
            <div>
              <label htmlFor="rp-1" className="text-xs font-medium text-gray-700 mb-1.5 block">New password</label>
              <input id="rp-1" type="password" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} className={input} />
            </div>
            <div>
              <label htmlFor="rp-2" className="text-xs font-medium text-gray-700 mb-1.5 block">Repeat new password</label>
              <input id="rp-2" type="password" autoComplete="new-password" value={pw2} onChange={(e) => setPw2(e.target.value)} className={input} />
            </div>
            {err && <p role="alert" className="text-red-600 text-xs">{err}</p>}
            <button type="submit" disabled={saving || hasSession === null}
              className="w-full py-2.5 rounded-xl text-sm font-semibold text-white flex items-center justify-center gap-2"
              style={{ background: "var(--dark)" }}>
              {saving && <Loader2 size={15} className="animate-spin" />}Save password
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
