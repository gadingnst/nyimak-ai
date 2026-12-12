/** Where and how to reach an OpenAI-compatible API (OpenAI, a gateway such as Nougate, OpenRouter, ...). */
export interface ApiConnection {
  /** Base URL up to the version, such as `https://api.openai.com/v1`. */
  baseUrl: string;
  apiKey: string;
}

export interface RequestOptions {
  signal?: AbortSignal;
}

/** Audio formats of `input_audio` content parts. */
export type InputAudioFormat = 'wav' | 'mp3';

export type ChatContentPart =
  | { type: 'text'; text: string; }
  | { type: 'input_audio'; input_audio: { data: string; format: InputAudioFormat; }; };

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string | ChatContentPart[];
}

export interface ChatCompletionRequest {
  model: string;
  messages: ChatMessage[];
  temperature?: number;
}

/** One entry of `GET /models`. */
export interface ModelInfo {
  id: string;
  owned_by?: string;
}

/** An HTTP or network failure of the API, with the status when there was one. */
export class ApiError extends Error {
  readonly status: number | null;

  constructor(message: string, status: number | null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }

  /** Whether trying the same request again may succeed: network errors, 408, 429 and 5xx. */
  get isRetryable(): boolean {
    return this.status === null || this.status === 408 || this.status === 429 || this.status >= 500;
  }
}
