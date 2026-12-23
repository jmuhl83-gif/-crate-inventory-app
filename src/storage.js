import { auth, db, storage } from "./firebase";
import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from "firebase/auth";
import {
  collection,
  doc,
  getDocs,
  setDoc,
  deleteDoc,
} from "firebase/firestore";
import {
  ref,
  uploadString,
  getDownloadURL,
  deleteObject,
} from "firebase/storage";

const JOBS_COLLECTION = "jobs";

export function login(email, password) {
  return signInWithEmailAndPassword(auth, email, password);
}

export function logout() {
  return signOut(auth);
}

export function onAuthChange(callback) {
  return onAuthStateChanged(auth, callback);
}

export async function saveJobs(jobs) {
  const snapshot = await getDocs(collection(db, JOBS_COLLECTION));
  const existingIds = snapshot.docs.map(d => d.id);
  const currentIds = jobs.map(j => j.id);

  await Promise.all(
    jobs.map(job => setDoc(doc(db, JOBS_COLLECTION, job.id), job))
  );

  const removedIds = existingIds.filter(id => !currentIds.includes(id));
  await Promise.all(
    removedIds.map(id => deleteDoc(doc(db, JOBS_COLLECTION, id)))
  );
}

export async function loadJobs() {
  const snapshot = await getDocs(collection(db, JOBS_COLLECTION));
  return snapshot.docs.map(d => d.data());
}

export async function savePhoto(id, data) {
  const photoRef = ref(storage, `photos/${id}`);
  await uploadString(photoRef, data, "data_url");
}

export async function loadPhoto(id) {
  const photoRef = ref(storage, `photos/${id}`);
  return await getDownloadURL(photoRef);
}

export async function deletePhoto(id) {
  const photoRef = ref(storage, `photos/${id}`);
  await deleteObject(photoRef);
}