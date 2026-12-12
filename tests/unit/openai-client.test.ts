import { afterEach, describe, expect, it, vi } from 'vitest';

import { buildUrl, createChatCompletion, listModels } from '@/packages/libs/OpenAI/client';
import { ApiError } from '@/packages/libs/OpenAI/interface';

const connection = { baseUrl: 'https://api.example.test/v1/', apiKey: 'test-key' };

function mockFetch(status: number, body: unknown) {
  const fetchMock = vi.fn(async() => new Response(typeof body === 'string' ? body : JSON.stringify(body), { status }));
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('buildUrl', () => {
  it('joins whatever slashes the user typed', () => {
    expect(buildUrl('https://a.test/v1', '/models')).toBe('https://a.test/v1/models');
    expect(buildUrl(' https://a.test/v1// ', 'models')).toBe('https://a.test/v1/models');
  });
});

describe('listModels', () => {
  it('GETs {base}/models with the bearer key and returns sorted ids', async() => {
    const fetchMock = mockFetch(200, { data: [{ id: 'zeta' }, { id: 'alpha' }, { id: '' }] });
    await expect(listModels(connection)).resolves.toEqual(['alpha', 'zeta']);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('https://api.example.test/v1/models');
    expect(init.method).toBe('GET');
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer test-key');
  });

  it('reports the API error message and status', async() => {
    mockFetch(401, { error: { message: 'Invalid API key' } });
    const error = await listModels(connection).catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).message).toBe('Invalid API key');
    expect((error as ApiError).status).toBe(401);
    expect((error as ApiError).isRetryable).toBe(false);
  });

  it('turns a network failure into a retryable ApiError', async() => {
    vi.stubGlobal('fetch', vi.fn(async() => {
      throw new TypeError('Failed to fetch');
    }));
    const error = await listModels(connection).catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).status).toBeNull();
    expect((error as ApiError).isRetryable).toBe(true);
  });

  it('rejects an answer without a data list', async() => {
    mockFetch(200, { models: [] });
    await expect(listModels(connection)).rejects.toThrow('no "data" list');
  });
});

describe('createChatCompletion', () => {
  it('POSTs the body and returns the first choice text', async() => {
    const fetchMock = mockFetch(200, { choices: [{ message: { content: 'halo' } }] });
    const body = { model: 'm', messages: [{ role: 'user' as const, content: 'hi' }] };
    await expect(createChatCompletion(connection, body)).resolves.toBe('halo');
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('https://api.example.test/v1/chat/completions');
    expect(JSON.parse(init.body as string)).toEqual(body);
  });

  it('treats 429 and 5xx as retryable', async() => {
    mockFetch(503, 'upstream down');
    const error = await createChatCompletion(connection, { model: 'm', messages: [] }).catch((caught: unknown) => caught);
    expect((error as ApiError).message).toBe('upstream down');
    expect((error as ApiError).isRetryable).toBe(true);
    expect(new ApiError('x', 429).isRetryable).toBe(true);
  });

  it('rejects an empty answer', async() => {
    mockFetch(200, { choices: [{ message: { content: '' } }] });
    await expect(createChatCompletion(connection, { model: 'm', messages: [] })).rejects.toThrow('no text');
  });
});
