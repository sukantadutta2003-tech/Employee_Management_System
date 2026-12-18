export type AiProviderName = 'gemini' | 'groq';

export function getConfiguredAiProvider(): AiProviderName | null {
  if (process.env.GEMINI_API_KEY?.trim()) return 'gemini';
  if (process.env.GROQ_API_KEY?.trim()) return 'groq';
  return null;
}

function extractJsonObject<T>(rawText: string): T {
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/, '')
    .trim();

  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  const slice =
    firstBrace >= 0 && lastBrace > firstBrace
      ? cleaned.slice(firstBrace, lastBrace + 1)
      : cleaned;

  return JSON.parse(slice) as T;
}

async function callGeminiJson<T>(
  apiKey: string,
  systemPrompt: string,
  userPrompt: string
): Promise<{ data: T; providerLabel: string }> {
  const models = [
    'gemini-3-flash-preview',
    'gemini-flash-latest',
    'gemini-3.1-flash-lite-preview',
    'gemini-2.5-flash',
  ];
  let lastError = 'Gemini request failed.';

  for (const model of models) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
        generationConfig: {
          temperature: 0.3,
          responseMimeType: 'application/json',
        },
      }),
    });

    if (!res.ok) {
      const errBody = await res.text();
      lastError = `Gemini (${model}) error ${res.status}: ${errBody.slice(0, 220)}`;
      if (res.status === 404) continue;
      throw new Error(lastError);
    }

    const json = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const text = json.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) {
      lastError = `Gemini (${model}) returned an empty response.`;
      continue;
    }

    return {
      data: extractJsonObject<T>(text),
      providerLabel: `Google ${model}`,
    };
  }

  throw new Error(lastError);
}

async function callGroqJson<T>(
  apiKey: string,
  systemPrompt: string,
  userPrompt: string
): Promise<{ data: T; providerLabel: string }> {
  const model = 'llama-3.3-70b-versatile';
  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.3,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    }),
  });

  if (!res.ok) {
    const errBody = await res.text();
    throw new Error(`Groq error ${res.status}: ${errBody.slice(0, 220)}`);
  }

  const json = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const text = json.choices?.[0]?.message?.content;
  if (!text) {
    throw new Error('Groq returned an empty response.');
  }

  return {
    data: extractJsonObject<T>(text),
    providerLabel: `Groq (${model})`,
  };
}

export async function generateStructuredJson<T>(
  systemPrompt: string,
  userPrompt: string
): Promise<{ data: T; providerLabel: string }> {
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  if (geminiKey) {
    return callGeminiJson<T>(geminiKey, systemPrompt, userPrompt);
  }

  const groqKey = process.env.GROQ_API_KEY?.trim();
  if (groqKey) {
    return callGroqJson<T>(groqKey, systemPrompt, userPrompt);
  }

  throw new Error(
    'No AI API key configured. Add GEMINI_API_KEY (free at aistudio.google.com/apikey) or GROQ_API_KEY to .env.local.'
  );
}
