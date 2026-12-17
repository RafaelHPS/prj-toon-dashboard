/** Any non-success response from the Riot API after retries are exhausted. */
export class RiotApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly path: string,
  ) {
    super(message)
    this.name = 'RiotApiError'
  }
}

/** 404 — e.g. a Riot ID that does not exist or an unranked player. */
export class RiotNotFoundError extends RiotApiError {
  constructor(path: string) {
    super(`Riot resource not found: ${path}`, 404, path)
    this.name = 'RiotNotFoundError'
  }
}

/** The response body did not match the expected schema (Riot changed the contract). */
export class RiotSchemaError extends Error {
  constructor(
    readonly path: string,
    details: string,
  ) {
    super(`Unexpected Riot API response for ${path}: ${details}`)
    this.name = 'RiotSchemaError'
  }
}
