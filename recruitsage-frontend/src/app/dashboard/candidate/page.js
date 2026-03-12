"use client";
import { useState, useEffect } from "react";

export default function CandidateDashboard() {
  // Auth check
  useEffect(() => {
    const t = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (!t) {
      window.location.href = "/signin";
    }
  }, []);

  // States
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState("");
  const [resumeId, setResumeId] = useState("");
  const [preview, setPreview] = useState("");
  const [score, setScore] = useState(null);
  const [aiScore, setAiScore] = useState(null);

  // Auth headers
  function authHeaders() {
    if (typeof window === "undefined") return {};
    const t = localStorage.getItem("token");
    return t ? { Authorization: `Bearer ${t}` } : {};
  }

  // Fetch jobs
  useEffect(() => {
    async function fetchJobs() {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/jobs`, {
          headers: { ...authHeaders() },
        });
        if (!res.ok) throw new Error("Failed to fetch jobs");
        const data = await res.json();
        setJobs(data.jobs || (Array.isArray(data) ? data : []));
      } catch (e) {
        setMsg(e.message);
      }
    }
    fetchJobs();
  }, []);

  // 🚀 REAL PDF UPLOAD + AI ANALYSIS
  async function handleUploadAndAnalyze() {
    setMsg("");
    if (!file) {
      setMsg("Please choose a PDF resume first.");
      return;
    }
    if (!selectedJobId) {
      setMsg("Please select a job first.");
      return;
    }

    setLoading(true);
    try {
      // FormData for PDF + job info
      const fd = new FormData();
      fd.append("file", file);
      fd.append("job_description", jobs.find(j => jobId(j) === selectedJobId)?.description || "");

      // 🚀 ONE CALL: Upload PDF → Extract text → AI Score
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/ai/analyze-resume`, {
        method: "POST",
        headers: { ...authHeaders() },
        body: fd,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || data.error || "Analysis failed");

      // 🎯 SET REAL AI RESULTS
      setPreview(data.resume_preview || data.extracted_resume || "Text extracted");
      setScore(data.score);
      setAiScore({
        score: data.score,
        percent: data.match_percent || `${Math.round(data.score * 100)}%`,
        match: data.match_percent,
        recommendation: data.recommendation,
        strengths: data.strengths || [],
        gaps: data.gaps || [],
        candidate_name: data.candidate_name,
        skills_match: data.skills_match
      });

      // Success message
      setMsg(`✅ Analyzed! Score: ${data.match_percent || Math.round(data.score * 100)}% - ${data.recommendation}`);
      
    } catch (e) {
      setMsg(`❌ Error: ${e.message}`);
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  // Job helpers
  function jobTitle(j) {
    return j?.title || j?.role || "Untitled role";
  }
  function jobCompany(j) {
    return j?.company || j?.org || "Company";
  }
  function jobLocation(j) {
    return j?.location || "Remote";
  }
  function jobDescription(j) {
    return j?.description || j?.desc || "";
  }
  function jobId(j) {
    return String(j?.id || j?.job_id || Math.random().toString(36).substr(2, 9));
  }

  return (
    <div className="space-y-8 min-h-screen bg-gradient-to-br from-blue-50 to-emerald-50 p-8">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl border border-emerald-200 p-8 text-center">
        <h1 className="text-5xl font-black bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent mb-4">
          Candidate Dashboard
        </h1>
        <p className="text-2xl text-gray-700">Upload PDF Resume → AI Instant Job Matching</p>
      </div>

      {/* Job Selection */}
      <div className="bg-white rounded-3xl shadow-2xl p-8 border border-emerald-200">
        <h2 className="text-3xl font-bold text-gray-900 mb-6">📋 Choose Job to Apply</h2>
        <select
          value={selectedJobId}
          onChange={(e) => {
            setSelectedJobId(e.target.value);
            setScore(null);
            setAiScore(null);
            setPreview("");
          }}
          className="w-full p-6 rounded-2xl border-2 border-gray-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 text-xl font-semibold"
        >
          <option value="">🔍 Select a job to match your resume...</option>
          {jobs.map((job) => (
            <option key={jobId(job)} value={jobId(job)}>
              {jobTitle(job)} @ {jobCompany(job)} - {jobLocation(job)}
            </option>
          ))}
        </select>
      </div>

      {/* 🚀 REAL PDF UPLOAD + AI */}
      <div className="bg-white rounded-3xl shadow-2xl p-10 border border-emerald-200">
        <h2 className="text-3xl font-bold text-gray-900 mb-8">
          {selectedJobId ? `Apply to: ${jobs.find(j => jobId(j) === selectedJobId)?.title}` : 'Upload Resume'}
        </h2>
        
        <div className="grid lg:grid-cols-2 gap-8 mb-8">
          {/* PDF Upload */}
          <div className="space-y-4">
            <label className="block text-xl font-bold text-gray-700">📄 Upload PDF Resume</label>
            <div className="border-4 border-dashed border-gray-300 rounded-3xl p-12 text-center hover:border-emerald-400 hover:bg-emerald-50 transition-all hover:shadow-xl">
              <input
                type="file"
                accept=".pdf"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="hidden"
                id="resume-upload"
              />
              <label htmlFor="resume-upload" className="cursor-pointer block w-full h-full flex flex-col items-center justify-center">
                {file ? (
                  <>
                    <div className="w-20 h-20 bg-emerald-500 rounded-2xl flex items-center justify-center mb-4">
                      <span className="text-2xl text-white font-bold">✅</span>
                    </div>
                    <div className="text-2xl font-bold text-emerald-700 mb-2">{file.name}</div>
                    <div className="text-lg text-emerald-600">{(file.size / 1024 / 1024).toFixed(2)} MB</div>
                  </>
                ) : (
                  <>
                    <div className="w-24 h-24 bg-gradient-to-br from-gray-200 to-gray-300 rounded-2xl flex items-center justify-center mb-6 shadow-lg">
                      <span className="text-3xl text-gray-500">📄</span>
                    </div>
                    <div className="text-2xl font-bold text-gray-700 mb-2">Drop PDF Resume</div>
                    <div className="text-lg text-gray-500 mb-4">or click to browse</div>
                    <div className="px-6 py-2 bg-emerald-500 text-white rounded-xl font-semibold text-sm hover:bg-emerald-600 transition-all">
                      Choose File
                    </div>
                  </>
                )}
              </label>
            </div>
          </div>

          {/* Job Preview */}
          {selectedJobId && (
            <div className="bg-gradient-to-b from-emerald-50 to-blue-50 rounded-3xl p-8 border-2 border-emerald-200 shadow-inner">
              <h3 className="text-2xl font-bold text-gray-900 mb-4">🎯 Target Job</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 bg-emerald-500 rounded-full"></div>
                  <span className="font-bold text-lg">{jobs.find(j => jobId(j) === selectedJobId)?.title}</span>
                </div>
                <p className="text-gray-700 text-lg">{jobLocation(jobs.find(j => jobId(j) === selectedJobId))}</p>
                <p className="text-gray-600 line-clamp-3">
                  {jobDescription(jobs.find(j => jobId(j) === selectedJobId))}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* 🚀 AI ANALYZE BUTTON */}
        <button
          onClick={handleUploadAndAnalyze}
          disabled={!file || !selectedJobId || loading}
          className="w-full bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white py-8 px-12 rounded-3xl text-2xl font-black shadow-2xl hover:shadow-4xl transform hover:-translate-y-2 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed mx-auto block"
        >
          {loading 
            ? <span className="flex items-center gap-3">
                <div className="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
                🤖 AI Analyzing Resume...
              </span> 
            : '🚀 Upload & Get AI Job Match Score'
          }
        </button>

        {/* Status Message */}
        {msg && (
          <div className={`mt-8 p-6 rounded-3xl shadow-lg text-center font-semibold text-lg ${
            msg.includes('✅') || msg.includes('🎯') 
              ? 'bg-emerald-50 border-4 border-emerald-300 text-emerald-800' 
              : 'bg-red-50 border-4 border-red-300 text-red-800'
          }`}>
            {msg}
          </div>
        )}
      </div>

      {/* 🎯 AI RESULTS */}
      {aiScore && (
        <div className="bg-white rounded-3xl shadow-2xl p-10 border-4 border-emerald-300">
          <h2 className="text-4xl font-black text-emerald-700 mb-8 flex items-center gap-4">
            🎯 AI Match Result: <span className="text-5xl">{aiScore.percent}</span>
          </h2>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-8">
            {/* Score Card */}
            <div className="bg-gradient-to-br from-emerald-500 to-teal-600 text-white rounded-3xl p-8 shadow-2xl">
              <div className="text-5xl font-black mb-2">{aiScore.percent}</div>
              <div className="text-xl opacity-90">Match Score</div>
            </div>

            {/* Recommendation */}
            <div className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white rounded-3xl p-8 shadow-2xl lg:col-span-2">
              <h3 className="text-2xl font-bold mb-4">🎯 Recommendation</h3>
              <p className="text-xl leading-relaxed">{aiScore.recommendation}</p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Strengths */}
            <div>
              <h4 className="text-2xl font-bold text-emerald-700 mb-6 flex items-center gap-3">
                ✅ Strengths Found
              </h4>
              <ul className="space-y-3">
                {aiScore.strengths.map((strength, i) => (
                  <li key={i} className="flex items-start gap-3 p-4 bg-emerald-50 rounded-2xl border-l-4 border-emerald-400">
                    <div className="w-6 h-6 bg-emerald-500 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5 text-white font-bold text-sm">✓</div>
                    <span className="text-lg">{strength}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Gaps */}
            {aiScore.gaps?.length > 0 && (
              <div>
                <h4 className="text-2xl font-bold text-orange-700 mb-6 flex items-center gap-3">
                  ⚠️  Skill Gaps
                </h4>
                <ul className="space-y-3">
                  {aiScore.gaps.map((gap, i) => (
                    <li key={i} className="flex items-start gap-3 p-4 bg-orange-50 rounded-2xl border-l-4 border-orange-400">
                      <div className="w-6 h-6 bg-orange-500 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5 text-white font-bold text-sm">!</div>
                      <span className="text-lg">{gap}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Resume Preview */}
          <div className="mt-12">
            <h4 className="text-2xl font-bold text-gray-900 mb-6">📄 Resume Preview (AI Analyzed)</h4>
            <div className="bg-gray-50 rounded-2xl p-8 border-2 border-gray-200 max-h-96 overflow-y-auto font-mono text-sm leading-relaxed">
              {preview}
            </div>
          </div>
        </div>
      )}

      {/* My Applications */}
      <div className="bg-white rounded-3xl shadow-xl p-8 border border-gray-200">
        <h2 className="text-3xl font-bold text-gray-900 mb-6">📋 My Applications</h2>
        <div className="grid gap-4">
          {[
            { job: "React Developer", company: "TechCorp", score: 92, status: "AI Matched ✅" },
            { job: "Data Analyst", company: "DataInc", score: 78, status: "Under Review" },
          ].map((app, i) => (
            <div key={i} className="flex items-center justify-between p-6 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-2xl border">
              <div>
                <div className="font-bold text-xl">{app.job}</div>
                <div className="text-gray-600">{app.company}</div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-emerald-600">{app.score}%</div>
                <div className="text-sm text-gray-600">{app.status}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
