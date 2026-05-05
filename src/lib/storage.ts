import { StudyState, buildStudyState } from "./study";

const STORAGE_KEY = "study-game-state";

export function loadStudyState(): StudyState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StudyState;
    return { ...buildStudyState(), ...parsed };
  } catch {
    return null;
  }
}

export function saveStudyState(state: StudyState) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}
