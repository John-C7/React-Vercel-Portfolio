// One requestAnimationFrame loop for the whole page. A job runs every frame until it returns false,
// and the loop stops when no job is left.
const jobs = new Set();
let raf = 0;
let last = 0;

function frame(now) {
  raf = 0;
  const dt = Math.min(50, Math.max(1, now - last));
  last = now;
  for (const job of [...jobs]) if (jobs.has(job) && !job(now, dt)) jobs.delete(job);
  if (jobs.size) raf = requestAnimationFrame(frame);
}

export function run(job) {
  jobs.add(job);
  if (!raf) {
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }
  return () => jobs.delete(job);
}
