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
  onSnapshot,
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

// Every job is its own document, so saving one job never touches the others.
export async function saveJob(job) {
  await setDoc(doc(db, JOBS_COLLECTION, job.id), job);
}

export async function removeJob(id) {
  await deleteDoc(doc(db, JOBS_COLLECTION, id));
}

export async function loadJobs() {
  const snapshot = await getDocs(collection(db, JOBS_COLLECTION));
  return snapshot.docs.map(d => d.data());
}

// Live updates: runs once right away, then again whenever anyone changes a job.
export function subscribeJobs(onData, onError) {
  return onSnapshot(
    collection(db, JOBS_COLLECTION),
    snapshot => onData(snapshot.docs.map(d => d.data())),
    onError
  );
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