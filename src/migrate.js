import { openDB } from "idb";
import { loadJobs, saveJobs, savePhoto } from "./storage";

const FLAG = "cratepro-legacy-migrated";

// One-time import of jobs/photos saved on this device by the old
// IndexedDB-only version of CratePro into Firebase. The local copy is
// left untouched. Returns the number of jobs imported.
export async function migrateLegacyData() {
  try {
    if (localStorage.getItem(FLAG)) return 0;
  } catch {
    // localStorage unavailable; fall through and rely on the merge below
  }

  const legacyDb = await openDB("cratepro", 2, {
    upgrade(db) {
      if (!db.objectStoreNames.contains("jobs")) db.createObjectStore("jobs");
      if (!db.objectStoreNames.contains("photos")) db.createObjectStore("photos");
    },
  });

  try {
    const legacyJobs = (await legacyDb.get("jobs", "all-jobs")) || [];

    if (!legacyJobs.length) {
      try { localStorage.setItem(FLAG, "1"); } catch { /* ignore */ }
      return 0;
    }

    // Upload every photo to Firebase Storage. If any upload fails this
    // throws, the flag is not set, and the import retries next time.
    async function movePhotos(photos = []) {
      for (const photo of photos) {
        const data = photo.data || (await legacyDb.get("photos", photo.id));
        if (!data) continue;
        await savePhoto(photo.id, data);
        delete photo.data; // keep job documents small
      }
    }

    for (const job of legacyJobs) {
      for (const crate of job.crates || []) {
        await movePhotos(crate.photos);
        for (const item of crate.items || []) {
          await movePhotos(item.photos);
        }
      }
    }

    const cloudJobs = await loadJobs();
    const cloudIds = new Set(cloudJobs.map(j => j.id));
    const toAdd = legacyJobs.filter(j => !cloudIds.has(j.id));

    if (toAdd.length) {
      await saveJobs([...cloudJobs, ...toAdd]);
    }

    try { localStorage.setItem(FLAG, "1"); } catch { /* ignore */ }
    return toAdd.length;
  } finally {
    legacyDb.close();
  }
}