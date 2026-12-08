"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import Link from "next/link";

export default function AdminLogin() {
  const [email,setEmail]=useState(""); const [password,setPassword]=useState("");
  const [error,setError]=useState(""); const [busy,setBusy]=useState(false); const router=useRouter();
  async function submit(e:React.FormEvent) {
    e.preventDefault(); setError("");
    if(!supabase){setError("Supabase is not configured. Follow SETUP.md first.");return;}
    setBusy(true);
    const {error}=await supabase.auth.signInWithPassword({email,password});
    setBusy(false);
    if(error){setError("Sign-in failed. Check your email and password, and confirm this account is an admin.");return;}
    router.push("/admin");
  }
  return <main className="admin-page"><div className="admin-box"><Link href="/" className="backlink">← EDU LIBRARY</Link><h1>Admin sign in</h1><p>Sign in with the administrator account created in Supabase.</p><form onSubmit={submit}><label>Email<input type="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Password<input type="password" required value={password} onChange={e=>setPassword(e.target.value)}/></label><button disabled={busy}>{busy?"Signing in...":"Sign in"}</button>{error&&<p className="error">{error}</p>}</form></div></main>;
}

