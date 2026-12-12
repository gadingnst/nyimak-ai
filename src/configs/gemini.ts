export interface GeminiModelOption {
  id: string;
  label: string;
}

/**
 * Models offered in Settings.
 * TODO(gemini): read the list from the API (`GET /v1beta/models`) once the client exists.
 */
export const GEMINI_MODELS: GeminiModelOption[] = [
  { id: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash' },
  { id: 'gemini-2.5-pro', label: 'Gemini 2.5 Pro' }
];

export const GEMINI_DEFAULT_MODEL = 'gemini-2.5-flash';

export const GEMINI_API_BASE_URL = 'https://generativelanguage.googleapis.com/v1beta';

/** Where a user creates their own API key. */
export const GEMINI_API_KEY_URL = 'https://aistudio.google.com/apikey';
