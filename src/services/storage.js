import { ALL_IDS } from "../content/units.js";

export const STORAGE_KEY = "system-design-endsem-checklist-v1";

const VALID_ID_SET = new Set(ALL_IDS);

export function sanitizeCompletedIds(ids) {
  if (!Array.isArray(ids)) return [];
  return [...new Set(ids.filter((id) => typeof id === "string" && VALID_ID_SET.has(id)))];
}

export function readCompletedProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return sanitizeCompletedIds(JSON.parse(raw));
  } catch {
    return [];
  }
}

export function saveCompletedProgress(completed) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sanitizeCompletedIds(completed)));
  } catch {
    // Ignore storage quota or private browsing write failures.
  }
}

export function createProgressExportPayload(completed) {
  return {
    app: "System Design End-Sem Checklist",
    exportedAt: new Date().toISOString(),
    completed: sanitizeCompletedIds(completed)
  };
}

export function parseProgressImport(rawText) {
  const data = JSON.parse(rawText);
  const incoming = Array.isArray(data) ? data : data?.completed;
  if (!Array.isArray(incoming)) {
    throw new Error("Invalid progress export format");
  }
  return sanitizeCompletedIds(incoming);
}
