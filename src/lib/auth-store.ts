let currentToken: string | null = null

export function setAccessToken(token: string | null): void {
  currentToken = token
}

export function getAccessToken(): string | null {
  return currentToken
}
