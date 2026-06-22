import { NextResponse } from "next/server";
import { gradeWithAI } from "@/lib/aiGrading";

export async function POST(req: Request) {
  try {
    const { problem, code, language } = await req.json();

    if (!problem || !code || !language) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const result = await gradeWithAI({
      problemTitle: problem,
      problemDescription: "",
      code,
      language,
      verdict: "accepted",
      testCasesPassed: 1,
      testCasesTotal: 1,
      executionTimeMs: 100,
    });

    return NextResponse.json(result);
  } catch (error: any) {
    console.error("AI Debug Test Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function GET() {
  const customUrl = process.env.CUSTOM_AI_GRADER_URL;
  const customKey = process.env.CUSTOM_AI_GRADER_KEY;
  const geminiKey = process.env.GEMINI_API_KEY;

  let customModelConnected = false;
  let customModelError = null;
  let cleanUrl = null;

  if (customUrl) {
    try {
      const urlObj = new URL(customUrl);
      cleanUrl = urlObj.hostname;
    } catch {
      cleanUrl = customUrl;
    }

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3500);

      // Attempt to ping the custom URL. We check if the server is up and listening.
      await fetch(customUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(customKey ? { Authorization: `Bearer ${customKey}` } : {}),
        },
        body: JSON.stringify({ ping: true }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      customModelConnected = true;
    } catch (err: any) {
      // If it returned a response but with bad method/status, the server is still up and reachable.
      // Network errors and timeouts throw.
      if (err.name === "AbortError") {
        customModelError = "Connection timed out after 3.5s";
      } else if (err.message && !err.message.includes("fetch")) {
        // Any error that isn't a direct network failure means the endpoint was reached
        customModelConnected = true;
      } else {
        customModelError = err.message || "Network connection failed";
      }
    }
  }

  return NextResponse.json({
    customModelConfigured: !!customUrl,
    customModelConnected,
    customModelError,
    customModelUrl: cleanUrl,
    geminiConfigured: !!geminiKey,
  });
}

