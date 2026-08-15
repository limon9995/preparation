// ApiError lives in its own file, separate from api-client.ts, specifically so 'use client'
// components can import the class (e.g. for `err instanceof ApiError` checks) without
// pulling in api-client.ts's `next/headers` dependency chain, which is server-only and
// breaks the client bundle if imported from a Client Component.
export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}
