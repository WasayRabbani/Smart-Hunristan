"use client";

import { useState, useEffect } from "react";
import Navbar from "@/components/layout/Navbar";
import Editor from "@monaco-editor/react";
import { 
  Play, Sparkles, Code2, AlertCircle, CheckCircle2, Zap, Clock, Shield, 
  Activity, RefreshCw, Sliders, Database, Cpu, Terminal, Copy, Check,
  AlertTriangle, FileText, ChevronDown, ChevronUp, ArrowRight, X
} from "lucide-react";
import toast from "react-hot-toast";

interface EnvironmentStatus {
  customModelUrlConfigured: boolean;
  customModelKeyConfigured: boolean;
  geminiKeyConfigured: boolean;
  customUrl: string | null;
}

interface ValidationResult {
  hasThought: boolean;
  hasStatus: boolean;
  hasTimeComplexity: boolean;
  hasSpaceComplexity: boolean;
  hasFeedback: boolean;
  hasScore: boolean;
  validScoreRange: boolean;
  validStatusValue: boolean;
}

interface TestResult {
  success: boolean;
  status: number;
  latency: number;
  envStatus: EnvironmentStatus;
  requestPayload: any;
  rawResponse: string;
  parsedJson: any;
  isJson: boolean;
  parseError: string | null;
  schemaValidation: ValidationResult;
}

const PROBLEM_PRESETS = {
  title: "Two Sum",
  description: "Given an array of integers 'nums' and an integer 'target', return indices of the two numbers such that they add up to 'target'. You may assume that each input would have exactly one solution, and you may not use the same element twice.",
  variants: [
    {
      id: "correct",
      name: "CORRECT (Optimal)",
      description: "Hash map approach with O(N) time and O(N) space complexity. Gold standard solution.",
      code: `def two_sum(nums, target):
    # O(N) Time | O(N) Space
    seen = {}
    for i, num in enumerate(nums):
        complement = target - num
        if complement in seen:
            return [seen[complement], i]
        seen[num] = i
    return []`
    },
    {
      id: "inefficient",
      name: "INEFFICIENT (Brute Force)",
      description: "Nested loop approach with O(N²) time complexity. Correct output but sub-optimal.",
      code: `def two_sum(nums, target):
    # O(N^2) Time | O(1) Space - Inefficient brute force
    n = len(nums)
    for i in range(n):
        for j in range(i + 1, n):
            if nums[i] + nums[j] == target:
                return [i, j]
    return []`
    },
    {
      id: "logic_error",
      name: "LOGIC ERROR (Subtle Bug)",
      description: "Uses the same index twice because the current number is added to 'seen' too early.",
      code: `def two_sum(nums, target):
    # Logic Error: putting elements in map before checking complement
    # Fails for cases like nums = [3, 2, 4], target = 6 (might return [0, 0])
    seen = {}
    for i, num in enumerate(nums):
        seen[num] = i
        complement = target - num
        if complement in seen:
            return [seen[complement], i]
    return []`
    },
    {
      id: "syntax_error",
      name: "SYNTAX ERROR",
      description: "Common typos, missing colons, and improper indentation that fails compilation.",
      code: `def two_sum(nums, target)
    seen = {}
    for i, num in enumerate(nums)
        complement = target - num
        if complement in seen
        return [seen[complement], i] # Mismatched colon/block
        seen[num] = i
    return []`
    },
    {
      id: "wrong_approach",
      name: "WRONG APPROACH",
      description: "Solves a different problem or is entirely incorrect logic (e.g. sorting and returning first two).",
      code: `def two_sum(nums, target):
    # Completely wrong logic: sorting first ruins original indices,
    # and returning the first two elements is unrelated to the target sum.
    nums.sort()
    return [0, 1]`
    }
  ]
};

export default function ModelChecker() {
  const [problemTitle, setProblemTitle] = useState(PROBLEM_PRESETS.title);
  const [problemDescription, setProblemDescription] = useState(PROBLEM_PRESETS.description);
  const [selectedVariant, setSelectedVariant] = useState(PROBLEM_PRESETS.variants[0]);
  const [code, setCode] = useState(PROBLEM_PRESETS.variants[0].code);
  const [language, setLanguage] = useState("python");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TestResult | null>(null);
  const [envStatus, setEnvStatus] = useState<EnvironmentStatus | null>(null);
  const [copied, setCopied] = useState(false);
  const [showRaw, setShowRaw] = useState(false);

  // Fetch initial env status
  useEffect(() => {
    async function checkEnv() {
      try {
        const res = await fetch("/api/model-check", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            code: "pass",
            language: "python",
            problemTitle: "Ping Test",
            problemDescription: "Ping Test"
          })
        });
        const data = await res.json();
        if (data.envStatus) {
          setEnvStatus(data.envStatus);
        }
      } catch (err) {
        console.error("Failed to fetch environment status", err);
      }
    }
    checkEnv();
  }, []);

  const handleVariantChange = (variantId: string) => {
    const variant = PROBLEM_PRESETS.variants.find(v => v.id === variantId);
    if (variant) {
      setSelectedVariant(variant);
      setCode(variant.code);
      toast.success(`Loaded ${variant.name} preset!`);
    }
  };

  const handleRunTest = async () => {
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch("/api/model-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          language,
          problemTitle,
          problemDescription
        }),
      });

      const data = await res.json();
      setResult(data);
      if (data.success && data.isJson) {
        toast.success("Response received and parsed successfully!");
      } else if (data.success) {
        toast("Response received, but failed to parse as JSON!", { icon: "⚠️" });
      } else {
        toast.error(data.error || "Model returned a failure status");
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to contact checker API");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success("Copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-bg grid-bg pb-20">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-6 pt-24">
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8 border-b border-border/40 pb-6">
          <div>
            <h1 className="text-3xl font-display font-extrabold tracking-tight gradient-text flex items-center gap-3">
              <Cpu className="text-accent animate-pulse-slow" size={32} /> AI Model Diagnostics
            </h1>
            <p className="text-muted text-sm mt-2 max-w-2xl">
              Inspect model connectivity, response structures, and verify if the fine-tuned Llama judge
              recognizes code vulnerabilities matching the 5 variant training strategy.
            </p>
          </div>
          
          {/* Quick Environment Badges */}
          <div className="flex flex-wrap gap-3 items-center">
            <div className="bg-surface/60 border border-border rounded-xl px-4 py-3 backdrop-blur-md flex items-center gap-3">
              <Database size={16} className="text-accent" />
              <div>
                <div className="text-[10px] text-muted font-bold uppercase tracking-wider">Model Grader URL</div>
                <div className="text-xs font-mono font-medium flex items-center gap-1.5 mt-0.5">
                  {envStatus?.customModelUrlConfigured ? (
                    <>
                      <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                      <span className="text-green-400 font-bold">Configured</span>
                      <span className="text-muted text-[10px]">({envStatus.customUrl})</span>
                    </>
                  ) : (
                    <>
                      <span className="w-2 h-2 rounded-full bg-red-500" />
                      <span className="text-red-400 font-bold">Missing URL</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="bg-surface/60 border border-border rounded-xl px-4 py-3 backdrop-blur-md flex items-center gap-3">
              <Sliders size={16} className="text-accent2" />
              <div>
                <div className="text-[10px] text-muted font-bold uppercase tracking-wider">Gemini Fallback</div>
                <div className="text-xs font-mono font-medium flex items-center gap-1.5 mt-0.5">
                  {envStatus?.geminiKeyConfigured ? (
                    <>
                      <span className="w-2 h-2 rounded-full bg-green-500" />
                      <span className="text-green-400">Available</span>
                    </>
                  ) : (
                    <>
                      <span className="w-2 h-2 rounded-full bg-yellow-500" />
                      <span className="text-yellow-400">Unconfigured</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* 5 Variant Strategy Selector */}
        <section className="bg-surface/40 backdrop-blur-md border border-border/80 rounded-2xl p-5 mb-8">
          <h2 className="text-xs uppercase font-extrabold tracking-widest text-muted mb-4 flex items-center gap-2">
            <Sliders size={14} className="text-accent2" /> 1. Select a Code Variant to Test
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {PROBLEM_PRESETS.variants.map((v) => (
              <button
                key={v.id}
                onClick={() => handleVariantChange(v.id)}
                className={`text-left p-4 rounded-xl border transition-all duration-200 ${
                  selectedVariant.id === v.id
                    ? "bg-accent/10 border-accent/60 shadow-lg shadow-accent/5"
                    : "bg-card/40 border-border/60 hover:bg-card/70 hover:border-accent2/30"
                }`}
              >
                <div className={`text-xs font-bold font-display ${selectedVariant.id === v.id ? "text-accent" : "text-text"}`}>
                  {v.name}
                </div>
                <div className="text-[10px] text-muted mt-1 leading-relaxed line-clamp-2">
                  {v.description}
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Main Grid: Input Workspace & Result Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Workspace - Left: 7 Cols */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Meta Configuration Card */}
            <div className="bg-card/30 backdrop-blur-md border border-border/60 rounded-2xl p-5 space-y-4">
              <h2 className="text-xs uppercase font-extrabold tracking-widest text-muted flex items-center gap-2">
                <FileText size={14} className="text-accent" /> 2. Meta Configuration
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] text-muted uppercase font-bold tracking-wider mb-1.5 block">Problem Title</label>
                  <input
                    type="text"
                    value={problemTitle}
                    onChange={(e) => setProblemTitle(e.target.value)}
                    className="w-full bg-surface/60 border border-border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-accent transition-all text-text font-semibold"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-muted uppercase font-bold tracking-wider mb-1.5 block">Programming Language</label>
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="w-full bg-surface/60 border border-border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-accent transition-all text-text font-semibold"
                  >
                    <option value="python">🐍 Python</option>
                    <option value="cpp">💎 C++</option>
                    <option value="java">☕ Java</option>
                    <option value="javascript">🌐 JavaScript</option>
                    <option value="c">🛠️ C</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[10px] text-muted uppercase font-bold tracking-wider mb-1.5 block">Problem Description</label>
                <textarea
                  value={problemDescription}
                  onChange={(e) => setProblemDescription(e.target.value)}
                  rows={3}
                  className="w-full bg-surface/60 border border-border rounded-xl p-4 text-xs focus:outline-none focus:border-accent transition-all text-text leading-relaxed resize-none"
                  placeholder="Describe the competitive programming problem here..."
                />
              </div>
            </div>

            {/* Monaco Editor Container */}
            <div className="bg-card/30 backdrop-blur-md border border-border/60 rounded-2xl overflow-hidden shadow-xl">
              <div className="bg-surface/80 px-4 py-3 border-b border-border/80 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Code2 size={16} className="text-accent" />
                  <span className="text-xs font-mono font-bold text-muted">Sandbox Editor - {language.toUpperCase()}</span>
                </div>
                <div className="flex gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-500/50" />
                  <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/50" />
                  <div className="w-2.5 h-2.5 rounded-full bg-green-500/50" />
                </div>
              </div>
              <Editor
                height="380px"
                language={language}
                theme="vs-dark"
                value={code}
                onChange={(v) => setCode(v || "")}
                options={{
                  fontSize: 13,
                  fontFamily: "'JetBrains Mono', monospace",
                  minimap: { enabled: false },
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                  padding: { top: 16, bottom: 16 },
                  cursorBlinking: "smooth",
                }}
              />
            </div>

            {/* Launch Button */}
            <button
              onClick={handleRunTest}
              disabled={loading}
              className="w-full py-4 text-base font-bold rounded-2xl bg-gradient-to-r from-accent to-accent2 hover:opacity-90 active:scale-[0.99] text-bg flex items-center justify-center gap-3 transition-all font-display glow-cyan shadow-xl cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-bg/30 border-t-bg rounded-full animate-spin" />
                  <span>Model is Evaluating Payload...</span>
                </>
              ) : (
                <>
                  <Play size={18} className="fill-current" />
                  <span>Send Submission to Model</span>
                  <Zap size={16} className="animate-bounce" />
                </>
              )}
            </button>
          </div>

          {/* Diagnostic Outputs - Right: 5 Cols */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Waiting State */}
            {!result && !loading && (
              <div className="bg-card/20 border-2 border-dashed border-border/40 rounded-2xl p-12 text-center flex flex-col items-center justify-center min-h-[580px] backdrop-blur-sm">
                <div className="w-16 h-16 rounded-2xl bg-surface/85 border border-border flex items-center justify-center mb-5 text-muted/40 animate-pulse">
                  <Terminal size={32} />
                </div>
                <h3 className="text-base font-bold mb-2 text-text">Waiting for Diagnostics Run</h3>
                <p className="text-muted text-xs max-w-xs mx-auto leading-relaxed">
                  Select one of the 5 code variants on the left, customize it if desired, and click "Send Submission to Model" to trigger diagnostics.
                </p>
              </div>
            )}

            {/* Loading State */}
            {loading && (
              <div className="bg-card/30 border border-border/60 rounded-2xl p-12 text-center flex flex-col items-center justify-center min-h-[580px] backdrop-blur-md">
                <div className="relative mb-8 flex items-center justify-center">
                  <div className="w-20 h-20 rounded-full border-4 border-accent/20 border-t-accent animate-spin" />
                  <Cpu className="absolute text-accent animate-pulse-slow" size={28} />
                </div>
                <h3 className="text-lg font-bold mb-2 text-accent">Calling Model Endpoint</h3>
                <p className="text-muted text-xs max-w-xs leading-relaxed">
                  Waiting for response from <span className="font-mono text-[10px] text-accent/80">{envStatus?.customUrl || "your-ai-model.com"}</span>. This can take up to 10 seconds.
                </p>
              </div>
            )}

            {/* Diagnostic Output Results */}
            {result && (
              <div className="space-y-6 animate-slide-up">
                
                {/* Latency & Connectivity Card */}
                <div className="bg-card/40 border border-border rounded-2xl p-5 backdrop-blur-md">
                  <div className="flex items-center justify-between border-b border-border/50 pb-3 mb-4">
                    <span className="text-[10px] uppercase font-bold tracking-widest text-muted">Network Telemetry</span>
                    <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold flex items-center gap-1 ${
                      result.success ? "bg-green-500/10 text-green-400 border border-green-500/20" : "bg-red-500/10 text-red-400 border border-red-500/20"
                    }`}>
                      {result.success ? <CheckCircle2 size={10} /> : <AlertCircle size={10} />}
                      HTTP {result.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-[10px] text-muted uppercase font-bold tracking-wider mb-1">Latency</div>
                      <div className="text-xl font-bold flex items-baseline gap-1.5">
                        <Clock size={16} className="text-accent2" />
                        <span>{result.latency} ms</span>
                      </div>
                      <div className="text-[10px] text-muted mt-1.5 font-medium">
                        {result.latency < 2000 ? "Blazing Fast ⚡" : result.latency < 5000 ? "Optimal latency 👍" : "Slow response ⚠️"}
                      </div>
                    </div>

                    <div>
                      <div className="text-[10px] text-muted uppercase font-bold tracking-wider mb-1">Format Status</div>
                      <div className="text-xl font-bold flex items-center gap-2">
                        {result.isJson ? (
                          <>
                            <CheckCircle2 size={18} className="text-green-400" />
                            <span className="text-green-400 text-sm font-display uppercase tracking-wider">Valid JSON</span>
                          </>
                        ) : (
                          <>
                            <AlertTriangle size={18} className="text-red-400" />
                            <span className="text-red-400 text-sm font-display uppercase tracking-wider">Invalid JSON</span>
                          </>
                        )}
                      </div>
                      <div className="text-[10px] text-muted mt-1.5 font-medium truncate">
                        {result.isJson ? "Parsed successfully" : result.parseError || "Not a JSON output"}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Schema validation Checklist */}
                <div className="bg-card/40 border border-border rounded-2xl p-5 backdrop-blur-md">
                  <h3 className="text-xs uppercase font-extrabold tracking-widest text-muted mb-4 flex items-center gap-2">
                    <Shield size={14} className="text-accent" /> Schema Validation Checklist
                  </h3>

                  <div className="space-y-2.5">
                    {/* Checking thought */}
                    <div className="flex items-center justify-between py-1.5 border-b border-border/30">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-text">1. Thought Monologue (`thought`)</span>
                        <span className="text-[9px] font-bold px-1.5 py-0.2 bg-accent/10 text-accent rounded uppercase border border-accent/25">CRITICAL</span>
                      </div>
                      <div>
                        {result.schemaValidation?.hasThought ? (
                          <Check className="text-green-400" size={16} />
                        ) : (
                          <X className="text-red-400" size={16} />
                        )}
                      </div>
                    </div>

                    {/* Checking status */}
                    <div className="flex items-center justify-between py-1.5 border-b border-border/30">
                      <span className="text-xs font-semibold text-text">2. Verdict Status (`status`)</span>
                      <div>
                        {result.schemaValidation?.hasStatus && result.schemaValidation?.validStatusValue ? (
                          <Check className="text-green-400" size={16} />
                        ) : result.schemaValidation?.hasStatus ? (
                          <span className="text-[10px] text-yellow-500 font-bold">Wrong Value</span>
                        ) : (
                          <X className="text-red-400" size={16} />
                        )}
                      </div>
                    </div>

                    {/* Checking score */}
                    <div className="flex items-center justify-between py-1.5 border-b border-border/30">
                      <span className="text-xs font-semibold text-text">3. AI Grade Score (`score`)</span>
                      <div>
                        {result.schemaValidation?.hasScore && result.schemaValidation?.validScoreRange ? (
                          <Check className="text-green-400" size={16} />
                        ) : result.schemaValidation?.hasScore ? (
                          <span className="text-[10px] text-yellow-500 font-bold">Out of Bounds</span>
                        ) : (
                          <X className="text-red-400" size={16} />
                        )}
                      </div>
                    </div>

                    {/* Checking time_complexity */}
                    <div className="flex items-center justify-between py-1.5 border-b border-border/30">
                      <span className="text-xs font-semibold text-text">4. Time Complexity (`time_complexity`)</span>
                      <div>
                        {result.schemaValidation?.hasTimeComplexity ? (
                          <Check className="text-green-400" size={16} />
                        ) : (
                          <X className="text-red-400" size={16} />
                        )}
                      </div>
                    </div>

                    {/* Checking space_complexity */}
                    <div className="flex items-center justify-between py-1.5 border-b border-border/30">
                      <span className="text-xs font-semibold text-text">5. Space Complexity (`space_complexity`)</span>
                      <div>
                        {result.schemaValidation?.hasSpaceComplexity ? (
                          <Check className="text-green-400" size={16} />
                        ) : (
                          <X className="text-red-400" size={16} />
                        )}
                      </div>
                    </div>

                    {/* Checking feedback */}
                    <div className="flex items-center justify-between py-1.5">
                      <span className="text-xs font-semibold text-text">6. Student Feedback (`feedback`)</span>
                      <div>
                        {result.schemaValidation?.hasFeedback ? (
                          <Check className="text-green-400" size={16} />
                        ) : (
                          <X className="text-red-400" size={16} />
                        )}
                      </div>
                    </div>
                  </div>

                  {!result.schemaValidation?.hasThought && result.isJson && (
                    <div className="mt-4 p-3 bg-yellow-500/5 border border-yellow-500/20 rounded-xl flex items-start gap-2.5">
                      <AlertTriangle className="text-yellow-500 shrink-0 mt-0.5" size={16} />
                      <p className="text-[10px] text-yellow-400 leading-relaxed">
                        <strong>Missing critical "thought" field!</strong> While the endpoint returned valid JSON, it did not include the `thought` field. Your dataset strategy requires this field for the Llama-3 model's internal reasoning checks.
                      </p>
                    </div>
                  )}
                </div>

                {/* Parsed JSON Review Output */}
                {result.isJson && result.parsedJson && (
                  <div className="bg-card/40 border border-border rounded-2xl p-5 backdrop-blur-md space-y-4">
                    
                    {/* Score and status header */}
                    <div className="flex items-center justify-between bg-surface/50 border border-border p-4 rounded-xl">
                      <div>
                        <div className="text-[10px] text-muted uppercase font-bold tracking-wider">Verdict Status</div>
                        <div className="text-xl font-bold font-display mt-0.5 flex items-center gap-1.5">
                          {result.parsedJson.status === "Pass" || result.parsedJson.status === "Passed" ? (
                            <>
                              <span className="w-2.5 h-2.5 rounded-full bg-green-500" />
                              <span className="text-green-400">{result.parsedJson.status}</span>
                            </>
                          ) : (
                            <>
                              <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
                              <span className="text-red-400">{result.parsedJson.status}</span>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="text-[10px] text-muted uppercase font-bold tracking-wider">Score</div>
                        <div className="text-3xl font-display font-extrabold text-accent mt-0.5">
                          {result.parsedJson.score}/100
                        </div>
                      </div>
                    </div>

                    {/* Thought Block */}
                    {result.parsedJson.thought && (
                      <div className="bg-accent2/5 border border-accent2/10 p-4 rounded-xl">
                        <div className="text-[10px] uppercase font-bold tracking-widest text-accent2 mb-1.5 flex items-center gap-1.5">
                          <Activity size={12} /> Model's Thinking Process
                        </div>
                        <p className="text-xs text-text leading-relaxed italic">
                          "{result.parsedJson.thought}"
                        </p>
                      </div>
                    )}

                    {/* Complexity Table */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-surface/50 border border-border p-3.5 rounded-xl">
                        <div className="text-[9px] uppercase font-bold tracking-wider text-muted mb-1">Time Complexity</div>
                        <div className="text-sm font-mono font-bold text-accent">
                          {result.parsedJson.time_complexity || "N/A"}
                        </div>
                      </div>
                      <div className="bg-surface/50 border border-border p-3.5 rounded-xl">
                        <div className="text-[9px] uppercase font-bold tracking-wider text-muted mb-1">Space Complexity</div>
                        <div className="text-sm font-mono font-bold text-accent">
                          {result.parsedJson.space_complexity || "N/A"}
                        </div>
                      </div>
                    </div>

                    {/* Feedback Block */}
                    <div className="bg-surface/50 border border-border p-4 rounded-xl">
                      <div className="text-[10px] uppercase font-bold tracking-widest text-muted mb-1.5">Feedback Response</div>
                      <p className="text-xs text-text leading-relaxed">
                        {result.parsedJson.feedback}
                      </p>
                    </div>

                  </div>
                )}

                {/* Raw Inspector Accordion */}
                <div className="bg-card/40 border border-border rounded-2xl overflow-hidden backdrop-blur-md">
                  <button
                    onClick={() => setShowRaw(!showRaw)}
                    className="w-full flex items-center justify-between p-4 bg-surface/40 hover:bg-surface/60 border-none outline-none cursor-pointer transition-colors"
                  >
                    <span className="text-xs uppercase font-extrabold tracking-widest text-muted flex items-center gap-2">
                      <Terminal size={14} /> Raw Response Output
                    </span>
                    {showRaw ? <ChevronUp size={16} className="text-muted" /> : <ChevronDown size={16} className="text-muted" />}
                  </button>

                  {showRaw && (
                    <div className="p-4 border-t border-border bg-black/60 relative">
                      <button
                        onClick={() => copyToClipboard(result.rawResponse)}
                        className="absolute top-3 right-3 p-1.5 bg-surface/80 hover:bg-surface border border-border rounded-lg text-muted hover:text-text transition-colors cursor-pointer"
                        title="Copy to clipboard"
                      >
                        {copied ? <Check size={14} className="text-green-400" /> : <Copy size={14} />}
                      </button>
                      <pre className="text-[11px] font-mono text-muted leading-relaxed overflow-x-auto whitespace-pre-wrap max-h-60 custom-scrollbar pr-6">
                        {result.rawResponse || "[Empty response payload]"}
                      </pre>
                    </div>
                  )}
                </div>

              </div>
            )}

          </div>

        </div>

      </div>
    </div>
  );
}
