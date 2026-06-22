import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const startTime = Date.now();
  try {
    const body = await request.json();
    const { code, language, problemTitle, problemDescription } = body;

    const customUrl = process.env.CUSTOM_AI_GRADER_URL;
    const customKey = process.env.CUSTOM_AI_GRADER_KEY;
    const geminiKey = process.env.GEMINI_API_KEY;

    // Environment info
    const envStatus = {
      customModelUrlConfigured: !!customUrl,
      customModelKeyConfigured: !!customKey,
      geminiKeyConfigured: !!geminiKey,
      customUrl: customUrl ? `${customUrl.slice(0, 15)}...` : null, // Mask url slightly for security
    };

    if (!code || !language || !problemTitle) {
      return NextResponse.json({
        success: false,
        error: "Missing code, language, or problemTitle",
        envStatus,
      }, { status: 400 });
    }

    if (!customUrl) {
      return NextResponse.json({
        success: false,
        error: "CUSTOM_AI_GRADER_URL is not configured in .env.local",
        envStatus,
      });
    }

    // Prepare messages payload (matching aiGrading.ts exactly)
    const JUDGE_SYSTEM = 'You are the official AI Judge for a competitive coding hackathon. Evaluate the submitted code for the given problem. Respond in strict JSON format only with fields: status, time_complexity, space_complexity, feedback, score.';
    const userPrompt = `Problem: ${problemTitle}\nLanguage: ${language}\n\nSubmitted Code:\n${code}`;
    
    const requestPayload = {
      messages: [
        { role: "system", content: JUDGE_SYSTEM },
        { role: "user", content: userPrompt }
      ],
      problem: problemTitle,
      code,
      language
    };

    let responseText = "";
    let responseStatus = 0;
    let responseHeaders: Record<string, string> = {};
    let errorMsg = "";

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 20000); // 20 second timeout

      const res = await fetch(customUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(customKey ? { Authorization: `Bearer ${customKey}` } : {}),
        },
        body: JSON.stringify(requestPayload),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      responseStatus = res.status;
      
      res.headers.forEach((value, key) => {
        responseHeaders[key] = value;
      });

      responseText = await res.text();
    } catch (fetchErr: any) {
      errorMsg = fetchErr.name === "AbortError" ? "Request timed out after 20 seconds" : fetchErr.message;
    }

    const latency = Date.now() - startTime;

    if (errorMsg) {
      return NextResponse.json({
        success: false,
        error: `Failed to contact custom model: ${errorMsg}`,
        latency,
        envStatus,
        requestPayload,
      });
    }

    // Try parsing the response as JSON
    let parsedJson = null;
    let parseError = null;
    let isJson = false;

    try {
      parsedJson = JSON.parse(responseText);
      isJson = true;
    } catch (e: any) {
      parseError = e.message;
      // Sometimes models wrap their JSON output in ```json ... ``` markdown code blocks
      const jsonMatch = responseText.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
      if (jsonMatch && jsonMatch[1]) {
        try {
          parsedJson = JSON.parse(jsonMatch[1].trim());
          isJson = true;
          parseError = "Note: Parsed successfully after removing markdown code block wrappers.";
        } catch (innerE: any) {
          parseError = `Failed to parse even after extracting markdown: ${innerE.message}`;
        }
      }
    }

    // Run custom checks on the schema
    const schemaValidation = {
      hasThought: parsedJson ? "thought" in parsedJson : false,
      hasStatus: parsedJson ? "status" in parsedJson : false,
      hasTimeComplexity: parsedJson ? "time_complexity" in parsedJson : false,
      hasSpaceComplexity: parsedJson ? "space_complexity" in parsedJson : false,
      hasFeedback: parsedJson ? "feedback" in parsedJson : false,
      hasScore: parsedJson ? "score" in parsedJson : false,
      validScoreRange: parsedJson && typeof parsedJson.score === "number" && parsedJson.score >= 0 && parsedJson.score <= 100,
      validStatusValue: parsedJson && (parsedJson.status === "Pass" || parsedJson.status === "Fail" || parsedJson.status === "Passed" || parsedJson.status === "Failed"),
    };

    return NextResponse.json({
      success: responseStatus >= 200 && responseStatus < 300,
      status: responseStatus,
      latency,
      envStatus,
      requestPayload,
      rawResponse: responseText,
      parsedJson,
      isJson,
      parseError,
      schemaValidation,
    });

  } catch (error: any) {
    const latency = Date.now() - startTime;
    console.error("Model check API route error:", error);
    return NextResponse.json({
      success: false,
      error: error.message || "Unknown server error",
      latency,
    }, { status: 500 });
  }
}
