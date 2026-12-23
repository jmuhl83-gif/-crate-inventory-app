// Helpers for keeping every person's screen in sync with the shared cloud data.

export function jobTime(job) {
  return job.createdMs || Date.parse(job.createdAt) || 0;
}

// Newest job first.
export function sortJobs(list) {
  return [...list].sort((a, b) => jobTime(b) - jobTime(a));
}

// Next number for an ID like "ABC-0007" or "ABC-0007-I003".
// It is one more than the highest number already used, so deleting a crate
// or item never causes an ID to be reused.
export function nextNumber(entries, pattern) {
  let max = 0;

  for (const entry of entries || []) {
    const match = String(entry.id).match(pattern);
    if (match) max = Math.max(max, parseInt(match[1], 10));
  }

  return max + 1;
}

// Combine the latest cloud data with what is currently on this screen.
// - A job with unsaved edits made here keeps the version from this screen.
// - A job this screen is deleting stays hidden until the delete finishes.
// - Everything else simply follows the cloud, so other people's changes appear.
export function mergeRemote(localJobs, remoteJobs, dirtyIds, deletingIds) {
  const localById = new Map(localJobs.map(job => [job.id, job]));
  const merged = [];
  const seen = new Set();

  for (const remote of remoteJobs) {
    if (deletingIds.has(remote.id)) continue;

    seen.add(remote.id);
    const local = localById.get(remote.id);
    merged.push(dirtyIds.has(remote.id) && local ? local : remote);
  }

  // A brand-new job made here that the cloud hasn't received yet.
  for (const local of localJobs) {
    if (!seen.has(local.id) && dirtyIds.has(local.id)) merged.push(local);
  }

  return sortJobs(merged);
}