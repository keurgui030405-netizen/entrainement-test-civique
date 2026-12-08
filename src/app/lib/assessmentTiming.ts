export function getElapsedDuration(totalSeconds: number, remainingSeconds: number): number {
  const boundedRemaining = Math.min(Math.max(remainingSeconds, 0), totalSeconds);
  return Math.max(0, totalSeconds - boundedRemaining);
}
