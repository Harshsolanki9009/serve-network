"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Lock, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface AdminLoginFormProps {
  supabaseConfigured: boolean;
}

export function AdminLoginForm({ supabaseConfigured }: AdminLoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!supabaseConfigured) {
      setError(
        "Supabase credentials are not configured yet in .env.local."
      );
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "Sign-in failed.");
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card className="mx-auto w-full max-w-md">
      <CardHeader className="space-y-2">
        <div className="inline-flex w-fit items-center gap-2 rounded-full border border-[#7296D4]/25 bg-[#EEF2FA] px-3 py-1 text-xs font-semibold text-[#3B5998]">
          <Lock className="size-3.5" aria-hidden="true" />
          <span>Authorized Administrator Only</span>
        </div>
        <CardTitle className="text-2xl text-foreground">
          <h1>Admin Sign In</h1>
        </CardTitle>
        <CardDescription className="text-muted-foreground">
          Sign in with the configured Serve Network administrator credentials.
          Public registration is disabled.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-5">
        {!supabaseConfigured ? (
          <div className="clay-inset p-4 text-xs leading-relaxed text-muted-foreground">
            <p className="font-semibold text-foreground">
              Supabase Environment Variables Required
            </p>
            <p className="mt-1">
              Configure the public Supabase URL, public anon key, and server
              credentials in{" "}
              <code className="font-mono text-foreground">.env.local</code> to
              enable administrator authentication.
            </p>
          </div>
        ) : null}

        {error ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <span>{error}</span>
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="admin-email">Administrator Email</Label>
            <Input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@example.com"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="admin-password">Password</Label>
            <Input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
            />
          </div>

          <Button
            type="submit"
            size="lg"
            disabled={submitting || !supabaseConfigured}
            className="w-full"
          >
            <span>{submitting ? "Verifying Session..." : "Sign In"}</span>
            <ArrowRight className="size-4" />
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
