// Server-only DeepSeek API client. Never imported from client components.

import https from "https";
import { HttpsProxyAgent } from "https-proxy-agent";

const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY;
const DEEPSEEK_BASE_URL = process.env.DEEPSEEK_BASE_URL || "https://api.deepseek.com";
const DEEPSEEK_MODEL = process.env.DEEPSEEK_MODEL || "deepseek-chat";
const PROXY_URL = process.env.OPENAI_PROXY_URL || process.env.HTTPS_PROXY || process.env.HTTP_PROXY;

export function isDeepSeekAvailable(): boolean {
  return !!DEEPSEEK_API_KEY;
}

export function safeParseJson(text: string): Record<string, unknown> | null {
  // Try pure JSON first
  try {
    return JSON.parse(text);
  } catch {
    // continue
  }

  // Try ```json code fence
  const fenceMatch = text.match(/```(?:json)?\s*\n?([\s\S]*?)\n?```/);
  if (fenceMatch) {
    try {
      return JSON.parse(fenceMatch[1]);
    } catch {
      // continue
    }
  }

  // Try to find JSON object boundaries
  const objMatch = text.match(/\{[\s\S]*\}/);
  if (objMatch) {
    try {
      return JSON.parse(objMatch[0]);
    } catch {
      // continue
    }
  }

  return null;
}

export async function callDeepSeek(
  systemPrompt: string,
  userMessage: string,
  options?: { temperature?: number; maxTokens?: number }
): Promise<string> {
  if (!DEEPSEEK_API_KEY) {
    throw new Error("DEEPSEEK_API_KEY not configured");
  }

  const url = new URL(DEEPSEEK_BASE_URL);

  const body = JSON.stringify({
    model: DEEPSEEK_MODEL,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userMessage },
    ],
    temperature: options?.temperature ?? 0.3,
    max_tokens: options?.maxTokens ?? 3000,
    response_format: { type: "json_object" },
  });

  const reqOptions: https.RequestOptions = {
    hostname: url.hostname,
    port: url.port || 443,
    path: url.pathname === "/" ? "/chat/completions" : `${url.pathname}/chat/completions`,
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${DEEPSEEK_API_KEY}`,
      "Content-Length": Buffer.byteLength(body).toString(),
    },
    timeout: 60000,
  };

  if (PROXY_URL) {
    reqOptions.agent = new HttpsProxyAgent(PROXY_URL);
  }

  return new Promise((resolve, reject) => {
    const req = https.request(reqOptions, (res) => {
      let data = "";
      res.on("data", (chunk: Buffer) => { data += chunk.toString(); });
      res.on("end", () => {
        try {
          const parsed = JSON.parse(data);
          if (res.statusCode !== 200) {
            reject(new Error(`DeepSeek API returned ${res.statusCode}: ${data.slice(0, 300)}`));
          } else {
            const content = parsed.choices?.[0]?.message?.content;
            if (!content) reject(new Error("Empty response from DeepSeek"));
            else resolve(content);
          }
        } catch {
          reject(new Error(`Failed to parse DeepSeek response: ${data.slice(0, 200)}`));
        }
      });
    });
    req.on("error", (e: Error) => reject(e));
    req.on("timeout", () => { req.destroy(); reject(new Error("DeepSeek API timed out")); });
    req.write(body);
    req.end();
  });
}
