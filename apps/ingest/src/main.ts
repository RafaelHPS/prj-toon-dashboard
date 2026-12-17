import { composeDependencies } from '@ingest/composition'
import { runSync } from '@ingest/sync/sync.orchestrator'

async function main(): Promise<void> {
  const { config, deps } = composeDependencies()
  const result = await runSync(deps, {
    maxMatchesPerPlayer: config.MAX_MATCHES_PER_PLAYER,
    backfillDays: config.BACKFILL_DAYS,
  })
  // A non-zero exit code turns the GitHub Actions run red so partial failures get noticed.
  if (result.status === 'FAILED') process.exitCode = 1
}

main().catch((error: unknown) => {
  // The logger may not exist yet (e.g. invalid env), so write the JSON line directly.
  process.stderr.write(
    `${JSON.stringify({
      level: 'fatal',
      service: 'toon-ingest',
      msg: error instanceof Error ? error.message : String(error),
    })}\n`,
  )
  process.exitCode = 1
})
