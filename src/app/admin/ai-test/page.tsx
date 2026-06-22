"use client";

import { useState, useEffect } from "react";
import { Brain, Code2, Play, Terminal, AlertCircle, CheckCircle2, Zap, Clock, Shield, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";

export default function AITestPage() {
  const [problem, setProblem] = useState("");
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("python");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [connection, setConnection] = useState<{
    customModelConfigured: boolean;
    customModelConnected: boolean;
    customModelError: string | null;
    customModelUrl: string | null;
    geminiConfigured: boolean;
  } | null>(null);
  const [checkingConnection, setCheckingConnection] = useState(false);

  const checkConnection = async () => {
    setCheckingConnection(true);
    try {
      const res = await fetch("/api/debug/ai-test");
      const data = await res.json();
      setConnection(data);
    } catch (err) {
      console.error("Failed to check model connection:", err);
    } finally {
      setCheckingConnection(false);
    }
  };

  useEffect(() => {
    checkConnection();
  }, []);

  const handleTest = async () => {
    if (!problem || !code) {
      toast.error("Please provide both problem and code");
      return;
    }

    setLoading(true);
    setResult(null);
    
    try {
      const res = await fetch("/api/debug/ai-test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ problem, code, language }),
      });

      const data = await res.json();
      
      if (!res.ok) throw new Error(data.error || "Testing failed");
      
      setResult(data);
      toast.success("AI Grading Complete!");
    } catch (err: any) {
      toast.error(err.message);
      setResult({ error: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg text-text p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-accent/20 flex items-center justify-center">
            <Brain className="text-accent" size={28} />
          </div>
          <div>
            <h1 className="font-display text-3xl font-bold">AI Model Playground</h1>
            <p className="text-muted text-sm">Test your fine-tuned Llama model directly</p>
          </div>
        </div>

        {/* Connection Status Bar */}
        <div className="bg-surface/60 border border-border/80 rounded-2xl p-4 mb-8 backdrop-blur-md flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-6">
            {/* Llama Model Connection */}
            <div className="flex items-center gap-2.5">
              <div className="text-[10px] text-muted uppercase font-bold tracking-widest">Custom Llama Model:</div>
              {connection ? (
                !connection.customModelConfigured ? (
                  <span className="inline-flex items-center gap-1 text-xs text-muted font-semibold">
                    <span className="w-2 h-2 rounded-full bg-muted/40" /> Not Configured
                  </span>
                ) : connection.customModelConnected ? (
                  <span className="inline-flex items-center gap-1.5 text-xs text-green-400 font-bold">
                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" /> Connected 
                    <span className="text-[10px] text-muted font-normal">({connection.customModelUrl})</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-xs text-red-400 font-bold" title={connection.customModelError || ""}>
                    <span className="w-2 h-2 rounded-full bg-red-500" /> Offline / Unreachable
                  </span>
                )
              ) : (
                <span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
              )}
            </div>

            {/* Gemini Fallback Connection */}
            <div className="flex items-center gap-2.5">
              <div className="text-[10px] text-muted uppercase font-bold tracking-widest">Gemini Fallback:</div>
              {connection ? (
                connection.geminiConfigured ? (
                  <span className="inline-flex items-center gap-1.5 text-xs text-cyan-400 font-semibold">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" /> Available
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-xs text-yellow-500 font-semibold">
                    <span className="w-1.5 h-1.5 rounded-full bg-yellow-500" /> Unconfigured
                  </span>
                )
              ) : (
                <span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
              )}
            </div>
          </div>

          {/* Test connection / Refresh Button */}
          <button
            onClick={checkConnection}
            disabled={checkingConnection}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-white/5 hover:bg-white/10 active:scale-[0.98] border border-white/8 rounded-xl text-xs font-semibold text-muted hover:text-text transition-all cursor-pointer disabled:opacity-50"
          >
            <RefreshCw size={12} className={checkingConnection ? "animate-spin" : ""} />
            {checkingConnection ? "Pinging..." : "Test Connection"}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* INPUTS */}
          <div className="space-y-6">
            <div className="glass rounded-2xl p-6 space-y-4">
              <div>
                <label className="text-xs font-bold text-muted uppercase tracking-widest mb-2 block">Problem Description</label>
                <textarea
                  value={problem}
                  onChange={(e) => setProblem(e.target.value)}
                  placeholder="e.g. Write a function that returns the sum of two numbers..."
                  className="w-full h-40 bg-surface border border-border rounded-xl p-4 text-sm focus:outline-none focus:border-accent transition-colors resize-none"
                />
              </div>

              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="text-xs font-bold text-muted uppercase tracking-widest mb-2 block">Programming Language</label>
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="w-full bg-surface border border-border rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-accent"
                  >
                    <option value="python">Python</option>
                    <option value="cpp">C++</option>
                    <option value="java">Java</option>
                    <option value="javascript">JavaScript</option>
                  </select>
                </div>
                <div className="flex-1 flex items-end">
                  <button
                    onClick={handleTest}
                    disabled={loading}
                    className="w-full btn-primary flex items-center justify-center gap-2 h-[42px]"
                  >
                    {loading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Play size={16} />}
                    {loading ? "Grading..." : "Run AI Review"}
                  </button>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-muted uppercase tracking-widest mb-2 block">Code to Review</label>
                <textarea
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="Paste your solution code here..."
                  className="w-full h-64 bg-surface border border-border rounded-xl p-4 font-mono text-xs focus:outline-none focus:border-accent transition-colors resize-none"
                />
              </div>
            </div>
          </div>

          {/* OUTPUT */}
          <div className="space-y-6">
            <div className="glass rounded-2xl p-6 h-full min-h-[600px] flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display font-bold text-lg flex items-center gap-2">
                  <Terminal size={18} className="text-accent2" /> Llama Output
                </h2>
                {result?.gradedBy && (
                  <span className="text-[10px] px-2 py-1 bg-green-500/10 text-green-400 border border-green-500/20 rounded-full">
                    {result.gradedBy === "custom_model" ? "Llama Active" : "Local Fallback"}
                  </span>
                )}
              </div>

              {!result ? (
                <div className="flex-1 flex flex-col items-center justify-center text-muted opacity-30">
                  <Brain size={60} strokeWidth={1} />
                  <p className="text-sm mt-4 italic">Waiting for input...</p>
                </div>
              ) : result.error ? (
                <div className="bg-red-500/5 border border-red-500/20 rounded-xl p-4 flex gap-3 items-start">
                  <AlertCircle className="text-red-400 shrink-0" size={18} />
                  <div>
                    <div className="text-sm font-bold text-red-400">Error</div>
                    <div className="text-xs text-red-400/80">{result.error}</div>
                  </div>
                </div>
              ) : (
                <div className="space-y-6 overflow-y-auto pr-2 custom-scrollbar">
                  {/* Score & Verdict Cards */}
                  <div className="grid grid-cols-2 gap-4">
                    {/* Score Card */}
                    <div className="bg-gradient-to-br from-accent/10 to-accent/2 border border-accent/20 p-5 rounded-2xl relative overflow-hidden shadow-lg shadow-accent/5">
                      <div className="text-[10px] text-muted uppercase font-bold tracking-widest mb-1">AI Score</div>
                      <div className="flex items-baseline gap-1 mt-2">
                        <span className="text-4xl font-extrabold tracking-tight text-accent">
                          {((result.aiScore !== undefined ? result.aiScore : result.score) ?? 0)}
                        </span>
                        <span className="text-xs text-muted font-bold font-mono">/ 100</span>
                      </div>
                      <div className="absolute top-2 right-2 opacity-15">
                        <Zap size={40} className="text-accent fill-current" />
                      </div>
                    </div>

                    {/* Category Card */}
                    {(() => {
                      const verdict = (result.verdict || "UNKNOWN").toUpperCase();
                      let colorClass = "border-white/5 bg-white/5 text-muted";
                      let bgGlow = "";
                      
                      if (verdict.includes("CORRECT")) {
                        colorClass = "border-emerald-500/30 bg-emerald-500/5 text-emerald-400";
                        bgGlow = "shadow-lg shadow-emerald-500/2";
                      } else if (verdict.includes("LOGIC")) {
                        colorClass = "border-amber-500/30 bg-amber-500/5 text-amber-400";
                        bgGlow = "shadow-lg shadow-amber-500/2";
                      } else if (verdict.includes("SYNTAX")) {
                        colorClass = "border-rose-500/30 bg-rose-500/5 text-rose-400";
                        bgGlow = "shadow-lg shadow-rose-500/2";
                      } else if (verdict.includes("INEFFICIENT")) {
                        colorClass = "border-yellow-500/30 bg-yellow-500/5 text-yellow-400";
                        bgGlow = "shadow-lg shadow-yellow-500/2";
                      } else if (verdict.includes("WRONG")) {
                        colorClass = "border-purple-500/30 bg-purple-500/5 text-purple-400";
                        bgGlow = "shadow-lg shadow-purple-500/2";
                      }

                      return (
                        <div className={`p-5 rounded-2xl border flex flex-col justify-between transition-all duration-300 ${colorClass} ${bgGlow}`}>
                          <div>
                            <div className="text-[10px] text-muted uppercase font-bold tracking-widest mb-1">Verdict Category</div>
                            <div className="text-base font-extrabold tracking-tight uppercase mt-2 font-display">
                              {verdict.replace(/_/g, " ")}
                            </div>
                          </div>
                          <div className="text-[9px] font-bold opacity-60 mt-1 uppercase tracking-wider">
                            Model Classification
                          </div>
                        </div>
                      );
                    })()}
                  </div>

                  {/* Complexity Grid */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-surface border border-border p-4 rounded-xl flex items-center gap-3">
                      <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-400">
                        <Clock size={16} />
                      </div>
                      <div>
                        <div className="text-[9px] text-muted uppercase font-bold tracking-widest">Time Complexity</div>
                        <div className="text-sm font-mono font-bold mt-0.5 text-emerald-400">{result.timeComplexity || "N/A"}</div>
                      </div>
                    </div>

                    <div className="bg-surface border border-border p-4 rounded-xl flex items-center gap-3">
                      <div className="p-2 bg-cyan-500/10 rounded-lg text-cyan-400">
                        <Zap size={16} />
                      </div>
                      <div>
                        <div className="text-[9px] text-muted uppercase font-bold tracking-widest">Space Complexity</div>
                        <div className="text-sm font-mono font-bold mt-0.5 text-cyan-400">{result.spaceComplexity || "N/A"}</div>
                      </div>
                    </div>
                  </div>

                  {/* Feedback Card */}
                  <div className="bg-card/80 border border-border/80 p-5 rounded-2xl relative overflow-hidden shadow-xl">
                    <div className="flex items-center gap-2 border-b border-border/40 pb-2 mb-3">
                      <Shield size={14} className="text-accent2" />
                      <h3 className="text-[10px] font-bold text-accent2 uppercase tracking-widest">Official AI Feedback</h3>
                    </div>
                    <p className="text-sm text-text/90 italic leading-relaxed pl-2 border-l-2 border-accent2">
                      &quot;{result.feedback}&quot;
                    </p>
                  </div>

                  {/* Suggestions */}
                  {result.suggestions && result.suggestions.length > 0 && (
                    <div className="space-y-3">
                      <h3 className="text-[10px] font-bold text-muted uppercase tracking-widest flex items-center gap-1.5">
                        <CheckCircle2 size={12} className="text-emerald-400" /> Improvement Suggestions
                      </h3>
                      <div className="space-y-2">
                        {result.suggestions.map((s: string, i: number) => (
                          <div key={i} className="flex gap-2.5 bg-surface border border-border/60 p-3.5 rounded-xl text-xs text-text/80">
                            <span className="text-accent shrink-0 font-bold">•</span>
                            {s}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* RAW JSON Accordion */}
                  <div className="mt-4 border border-border rounded-xl overflow-hidden bg-black/30">
                    <div className="bg-surface/50 px-4 py-2 border-b border-border flex items-center justify-between">
                      <span className="text-[9px] font-mono text-muted uppercase tracking-wider">Debug: Raw Model Response</span>
                    </div>
                    <pre className="p-4 text-[10px] font-mono text-muted/80 overflow-x-auto max-h-48 custom-scrollbar">
                      {JSON.stringify(result, null, 2)}
                    </pre>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
