import { FormEvent, useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function AdminLogin() {
  const [, navigate] = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const login = trpc.auth.login.useMutation({ onSuccess: () => navigate("/admin") });
  const submit = (event: FormEvent) => { event.preventDefault(); login.mutate({ email, password }); };
  return <main className="min-h-screen bg-background text-foreground flex items-center justify-center px-6"><form onSubmit={submit} className="w-full max-w-md space-y-6 rounded-2xl border border-border bg-card p-8 shadow-xl"><div><p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">JRWorks TS</p><h1 className="mt-2 text-3xl font-semibold">Admin sign in</h1><p className="mt-2 text-sm text-muted-foreground">Use the administrator credentials configured for this deployment.</p></div><div className="space-y-2"><Label htmlFor="email">Email</Label><Input id="email" type="email" autoComplete="username" required value={email} onChange={e => setEmail(e.target.value)} /></div><div className="space-y-2"><Label htmlFor="password">Password</Label><Input id="password" type="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} /></div>{login.error && <p role="alert" className="text-sm text-destructive">{login.error.message}</p>}<Button type="submit" className="w-full" disabled={login.isPending}>{login.isPending ? "Signing in…" : "Sign in"}</Button></form></main>;
}
