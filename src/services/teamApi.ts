export class TeamApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

export async function teamApi<T>(
  path: string,
  { method = 'GET', body, signal }: { method?: string; body?: unknown; signal?: AbortSignal } = {},
): Promise<T> {
  const headers: Record<string, string> = {};
  if (method !== 'GET') headers['X-Ryuzy-Request'] = '1';
  if (body !== undefined) headers['Content-Type'] = body instanceof File ? body.type : 'application/json';
  const response = await fetch(path, {
    method, headers, signal, cache: 'no-store',
    body: body instanceof File ? body : body === undefined ? undefined : JSON.stringify(body),
  });
  const result = response.headers.get('Content-Type')?.includes('application/json') ? await response.json() : null;
  if (!response.ok || !result) throw new TeamApiError(result?.error ?? 'Could not reach the studio server.', response.status);
  return result as T;
}
