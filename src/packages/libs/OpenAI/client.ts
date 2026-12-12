import { type ApiConnection, ApiError, type ChatCompletionRequest, type ModelInfo, type RequestOptions } from './interface';

/**
 * Joins the base URL and a path, whatever trailing slash the user typed
 * @param baseUrl - such as `https://api.openai.com/v1/`
 * @param path - such as `/models`
 */
export function buildUrl(baseUrl: string, path: string): string {
  return `${baseUrl.trim().replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`;
}

/** Message of an error body (`{ error: { message } }` in the OpenAI format), else the status text. */
async function readErrorMessage(response: Response): Promise<string> {
  const text = await response.text().catch(() => '');
  try {
    const body = JSON.parse(text) as { error?: { message?: string; } | string; message?: string; };
    const message = typeof body.error === 'string' ? body.error : body.error?.message ?? body.message;
    if (message) return message;
  } catch {
    // Not JSON: fall through to the raw text.
  }
  return text.slice(0, 300) || `${response.status} ${response.statusText}`;
}

async function request<T>(connection: ApiConnection, path: string, init: RequestInit, options: RequestOptions): Promise<T> {
  let response: Response;
  try {
    response = await fetch(buildUrl(connection.baseUrl, path), {
      ...init,
      signal: options.signal,
      headers: {
        'Authorization': `Bearer ${connection.apiKey}`,
        'Content-Type': 'application/json',
        ...init.headers
      }
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error;
    throw new ApiError(error instanceof Error ? error.message : String(error), null);
  }
  if (!response.ok) {
    throw new ApiError(await readErrorMessage(response), response.status);
  }
  return response.json() as Promise<T>;
}

/**
 * Model ids the API offers, sorted (`GET {base}/models`)
 * @param connection - base URL and key
 * @param options - abort signal
 */
export async function listModels(connection: ApiConnection, options: RequestOptions = {}): Promise<string[]> {
  const body = await request<{ data?: ModelInfo[]; }>(connection, '/models', { method: 'GET' }, options);
  if (!Array.isArray(body.data)) {
    throw new ApiError('The /models answer has no "data" list', null);
  }
  return body.data.map(model => model.id).filter(Boolean).sort((a, b) => a.localeCompare(b));
}

/**
 * Text of the first choice of a chat completion (`POST {base}/chat/completions`)
 * @param connection - base URL and key
 * @param body - model, messages and sampling
 * @param options - abort signal
 */
export async function createChatCompletion(
  connection: ApiConnection,
  body: ChatCompletionRequest,
  options: RequestOptions = {}
): Promise<string> {
  const result = await request<{ choices?: { message?: { content?: string | null; }; }[]; }>(
    connection,
    '/chat/completions',
    { method: 'POST', body: JSON.stringify(body) },
    options
  );
  const content = result.choices?.[0]?.message?.content;
  if (typeof content !== 'string' || content.trim() === '') {
    throw new ApiError('The model answered with no text', null);
  }
  return content;
}
