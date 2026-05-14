"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(error.message);
      setLoading(false);
    } else {
      router.push("/admin");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0a0a0f] text-white">
      <div className="glass-card p-8 w-full max-w-md">
        <h1 className="neon-text text-center text-2xl mb-8">SYS_ADMIN LOGIN</h1>
        
        {error && (
          <div className="bg-red-500/20 border border-red-500 text-red-200 p-3 rounded mb-4 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="flex flex-col gap-4">
          <div>
            <label className="block text-xs font-mono text-gray-400 mb-1">EMAIL_ID</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-[#12121a] border border-[#252538] rounded px-4 py-2 text-white focus:outline-none focus:border-[#00f0ff] transition-colors"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-mono text-gray-400 mb-1">PASSWORD_KEY</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-[#12121a] border border-[#252538] rounded px-4 py-2 text-white focus:outline-none focus:border-[#00f0ff] transition-colors"
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="mt-4 bg-transparent border border-[#00f0ff] text-[#00f0ff] hover:bg-[#00f0ff] hover:text-black py-2 rounded transition-all uppercase tracking-widest font-mono text-sm font-bold"
          >
            {loading ? "AUTHENTICATING..." : "ACCESS_GRANTED"}
          </button>
        </form>
      </div>
    </div>
  );
}
