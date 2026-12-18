/** True while `next build` is running (set by Next itself). */
export function isBuildPhase(env: Record<string, string | undefined> = process.env): boolean {
  return env.NEXT_PHASE === "phase-production-build";
}

/**
 * A BUILD must never depend on the API or database being reachable. Call this where a data failure would otherwise throw:
 * during `next build` it opts the page out of prerendering (it then renders on demand, ISR/dynamic) instead of failing the deploy or baking in an empty page.
 * Outside the build it does nothing, so runtime behaviour (throw, keep the last good ISR copy) is unchanged.
 */
export async function bailOutOfPrerenderIfBuilding(reason: string): Promise<void> {
  if (!isBuildPhase()) return;
  console.warn(`[build] ${reason}: rendering on demand instead of prerendering`);
  const { connection } = await import("next/server");
  await connection();   // throws the framework's dynamic-bailout signal during static generation
}
