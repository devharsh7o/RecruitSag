"use client";
import { useState } from "react";

export default function SignIn() {
  const [email, setEmail] = useState("hr@test.com");
  const [password, setPassword] = useState("12345678");
  const [role, setRole] = useState("hr");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  // ✅ FIXED: Correct backend endpoint + role field
  async function handleSubmit(e) {
    e.preventDefault();
    
    // 8-char password validation
    if (password.length < 8) {
      setErr("Password must be 8+ characters");
      return;
    }
    
    setErr("");
    setLoading(true);
    
    try {
      // ✅ FIXED: /auth/login + role included
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          email, 
          password, 
          role  // Backend expects role!
        }),
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.detail || data.message || "Login failed");
      }

      // ✅ FIXED: Save token + role-based redirect
      localStorage.setItem("token", data.token);
      localStorage.setItem("role", data.role);
      
      // Role-based dashboard redirect
      if (data.role === "hr") {
        window.location.href = "/dashboard/hr";
      } else {
        window.location.href = "/dashboard/candidate";
      }
      
    } catch (e) {
      console.error("Login error:", e);
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  }

  function signInWithGoogle() {
    window.alert("🚀 Google OAuth coming soon!");
  }

  function signInWithLinkedIn() {
    window.alert("🚀 LinkedIn OAuth coming soon!");
  }

  return (
    <div className="min-h-[80vh] bg-gradient-to-br from-indigo-50 to-emerald-50">
      <div className="max-w-md mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-black bg-gradient-to-r from-indigo-600 to-emerald-600 bg-clip-text text-transparent">
            Recruit7Sage
          </h1>
          <p className="mt-2 text-xl text-gray-600">AI-Powered Recruitment Platform</p>
        </div>

        {/* Social auth */}
        <div className="grid gap-3 mb-8">
          <button
            type="button"
            onClick={signInWithGoogle}
            className="w-full inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-gray-200 bg-white/80 backdrop-blur-sm py-4 hover:bg-gray-50 hover:shadow-xl transition-all"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="w-6 h-6">
              <path fill="#FFC107" d="M43.611 20.083h-1.611v-.083H24v8h11.303c-1.648 4.651-6.08 8-11.303 8-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.153 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.954 4 4 12.954 4 24s8.954 20 20 20 20-8.954 20-20c0-1.341-.138-2.651-.389-3.917z"/>
              <path fill="#FF3D00" d="M6.306 14.691l6.571 4.818C14.4 16.124 18.842 12 24 12c3.059 0 5.842 1.153 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.738 8.337 6.306 14.691z"/>
              <path fill="#4CAF50" d="M24 44c5.155 0 9.93-1.976 13.513-5.197l-6.243-5.283C29.094 35.824 26.68 36.8 24 36.8c-5.208 0-9.62-3.321-11.275-7.946l-6.535 5.033C9.56 39.548 16.303 44 24 44z"/>
              <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303c-.792 2.237-2.247 4.166-3.99 5.52l.003.002 6.243 5.283C39.201 36.907 44 31.5 44 24c0-1.341-.138-2.651-.389-3.917z"/>
            </svg>
            <span className="text-lg font-semibold">Continue with Google</span>
          </button>

          <button
            type="button"
            onClick={signInWithLinkedIn}
            className="w-full inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-gray-200 bg-white/80 backdrop-blur-sm py-4 hover:bg-gray-50 hover:shadow-xl transition-all"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" className="w-6 h-6" fill="#0A66C2">
              <path d="M218.123 0H37.877C16.955 0 0 16.955 0 37.877v180.246C0 239.045 16.955 256 37.877 256h180.246C239.045 256 256 239.045 256 218.123V37.877C256 16.955 239.045 0 218.123 0zM79.681 211.59H46.539V98.783h33.142V211.59zM63.086 83.113h-.221c-11.121 0-18.32-7.652-18.32-17.216 0-9.787 7.42-17.217 18.762-17.217 11.342 0 18.319 7.43 18.54 17.217 0 9.564-7.198 17.216-18.761 17.216zM211.59 211.59h-33.142v-60.34c0-15.161-5.427-25.515-18.982-25.515-10.36 0-16.513 6.968-19.209 13.699-.99 2.411-1.261 5.778-1.261 9.145v63.011H106.79s.441-102.267 0-112.807h33.142v15.979c4.405-6.797 12.284-16.487 29.848-16.487 21.801 0 41.81 14.233 41.81 44.805v68.51z"/>
            </svg>
            <span className="text-lg font-semibold">Continue with LinkedIn</span>
          </button>
        </div>

        <div className="my-8 flex items-center gap-4">
          <div className="h-px bg-gray-200 flex-1" />
          <span className="text-lg font-semibold text-gray-500">or</span>
          <div className="h-px bg-gray-200 flex-1" />
        </div>

        {err && (
          <div className="mb-6 p-4 rounded-2xl border-2 border-red-200 bg-red-50 text-red-800 font-semibold text-center">
            ❌ {err}
          </div>
        )}

        {/* ✅ FIXED FORM */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-lg font-semibold text-gray-700 mb-3">
              Email Address
            </label>
            <input
              type="email"
              required
              className="w-full px-5 py-4 rounded-2xl border-2 border-gray-200 focus:ring-4 focus:ring-indigo-200 focus:border-indigo-500 text-lg font-medium"
              placeholder="hr@test.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-lg font-semibold text-gray-700 mb-3">
              Password (8+ chars)
            </label>
            <input
              type="password"
              required
              className="w-full px-5 py-4 rounded-2xl border-2 border-gray-200 focus:ring-4 focus:ring-indigo-200 focus:border-indigo-500 text-lg font-medium"
              placeholder="12345678"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {/* ✅ NEW: Role selector */}
          <div>
            <label className="block text-lg font-semibold text-gray-700 mb-3">
              Login As
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full px-5 py-4 rounded-2xl border-2 border-gray-200 focus:ring-4 focus:ring-indigo-200 focus:border-indigo-500 text-lg font-medium"
            >
              <option value="hr">👨‍💼 HR Dashboard (Post Jobs)</option>
              <option value="candidate">👨‍💻 Candidate Dashboard (Apply)</option>
            </select>
          </div>

          <button
            disabled={loading || password.length < 8}
            type="submit"
            className="w-full bg-gradient-to-r from-indigo-600 to-emerald-600 hover:from-indigo-700 hover:to-emerald-700 text-white py-6 px-8 rounded-3xl text-xl font-black shadow-2xl hover:shadow-3xl transform hover:-translate-y-1 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <span className="flex items-center gap-3">
                <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Signing In...
              </span>
            ) : (
              "🚀 Sign In"
            )}
          </button>
        </form>

        {/* ✅ TEST CREDENTIALS */}
        <div className="mt-12 pt-8 border-t-2 border-gray-100">
          <div className="bg-emerald-50 border-2 border-emerald-200 rounded-2xl p-6 text-center">
            <div className="text-xl font-bold text-emerald-800 mb-4">🧪 Quick Test Accounts</div>
            <div className="grid md:grid-cols-2 gap-4 text-lg">
              <div className="bg-white rounded-xl p-4">
                <div className="font-bold text-emerald-700">HR:</div>
                <div>hr@test.com</div>
                <div className="font-mono bg-emerald-100 px-3 py-1 rounded-lg">12345678</div>
              </div>
              <div className="bg-white rounded-xl p-4">
                <div className="font-bold text-blue-700">Candidate:</div>
                <div>candidate@test.com</div>
                <div className="font-mono bg-blue-100 px-3 py-1 rounded-lg">12345678</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
