let lastTime = performance.now();
let pauseCount = 0;
let totalPauseDuration = 0;

export function updateToken(): void {
  const now = performance.now();
  const elapsed = now - lastTime;
  
  if (elapsed > 600) {
    pauseCount++;
    totalPauseDuration += elapsed;
  }
  
  lastTime = now;
}

export function isPaused(threshold = 600): boolean {
  return performance.now() - lastTime > threshold;
}

export function getPauseMetrics() {
  return {
    count: pauseCount,
    totalDuration: totalPauseDuration,
    averageDuration: pauseCount > 0 
      ? totalPauseDuration / pauseCount 
      : 0
  };
}

export function reset(): void {
  lastTime = performance.now();
  pauseCount = 0;
  totalPauseDuration = 0;
}
