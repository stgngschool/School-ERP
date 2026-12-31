/**
 * Class and Section Normalization Utilities
 * Ensures consistent handling of class names like "Class 5", "5", "5-A", "Class 5-A", "Nursery", "Pre-KG", etc.
 */

const ROMAN_NUMERALS: Record<string, number> = {
  i: 1,
  ii: 2,
  iii: 3,
  iv: 4,
  v: 5,
  vi: 6,
  vii: 7,
  viii: 8,
  ix: 9,
  x: 10,
  xi: 11,
  xii: 12,
};

export function normalizeClassName(className: any): string {
  if (!className && className !== 0) return "";
  let norm = String(className).trim().replace(/^class\s*/i, "").trim();

  // If contains hyphen e.g. "5-A", "Class 10-B", but NOT compound names like "Pre-KG", "Play-Group"
  if (norm.includes("-")) {
    const parts = norm.split("-");
    const lastPart = parts[parts.length - 1].trim();
    // If the part after hyphen is a single letter (section like A, B, C, D) or "all"
    if (/^[a-zA-Z]$/i.test(lastPart) || /^all$/i.test(lastPart)) {
      norm = parts.slice(0, -1).join("-").trim().replace(/^class\s*/i, "").trim();
    }
  }

  // Remove common ordinal suffixes e.g. "5th" -> "5", "10th" -> "10", "1st" -> "1"
  norm = norm.replace(/^(\d+)(st|nd|rd|th)$/i, "$1");

  return norm;
}

export function normalizeSectionName(section?: any, fallbackFromClass?: any): string {
  if (section !== undefined && section !== null && String(section).trim() !== "") {
    return String(section).trim().toUpperCase();
  }
  const fallbackStr = fallbackFromClass !== undefined && fallbackFromClass !== null ? String(fallbackFromClass) : "";
  if (fallbackStr && fallbackStr.includes("-")) {
    const parts = fallbackStr.split("-");
    const lastPart = parts[parts.length - 1].trim();
    if (/^[a-zA-Z]$/i.test(lastPart)) {
      return lastPart.toUpperCase();
    }
  }
  return "A";
}

/**
 * Returns a standardized class key, e.g. "5-A", "10-A", "NURSERY-A", "LKG-A", "PRE-KG-A"
 */
export function getCleanClassKey(clsName: any, secName?: any): string {
  if (!clsName && clsName !== 0) return "";
  const raw = String(clsName).trim();
  
  const sec = normalizeSectionName(secName, raw);
  const cName = normalizeClassName(raw);

  if (!cName) return "";
  return `${cName}-${sec}`;
}

/**
 * Matches a student's class and section against a selected class key (e.g. "5-A" or "Class 5-A" or "ALL")
 */
export function matchStudentToClass(
  student: { class: string; section?: string },
  selectedClass: string
): boolean {
  if (!selectedClass) return false;
  if (selectedClass.toUpperCase() === "ALL") return true;

  const targetKey = getCleanClassKey(selectedClass).toLowerCase();
  const studentKey = getCleanClassKey(student.class, student.section).toLowerCase();

  if (studentKey === targetKey) return true;

  // Also check if normalized class names match
  const normStudentClass = normalizeClassName(student.class).toLowerCase();
  const normTargetClass = normalizeClassName(selectedClass).toLowerCase();
  if (normStudentClass === normTargetClass) {
    const studentSec = normalizeSectionName(student.section, student.class).toLowerCase();
    const targetSec = normalizeSectionName(undefined, selectedClass).toLowerCase();
    if (studentSec === targetSec) return true;
  }

  return false;
}

/**
 * Returns user-friendly display string, e.g. "5-A" -> "Class 5-A", "NURSERY-A" -> "Class Nursery-A", "ALL" -> "All Classes"
 */
export function normalizeDisplayClassName(classKey: string): string {
  if (!classKey) return "";
  if (classKey.toUpperCase() === "ALL") return "All Classes";
  const clean = classKey.replace(/^class\s*/i, "").trim();
  return `Class ${clean}`;
}

/**
 * Natural ordering score for school classes
 */
export const classOrderScore = (cls: string): number => {
  const norm = cls.toLowerCase().replace(/^class\s*/i, "").trim();
  if (norm.includes("play") || norm.includes("daycare")) return 1;
  if (norm.includes("nurs") || norm.includes("prep")) return 2;
  if (norm.includes("lkg") || norm.includes("lower")) return 3;
  if (norm.includes("ukg") || norm.includes("upper") || norm.includes("kg")) return 4;

  const rawNum = norm.split("-")[0].trim();
  const num = parseInt(rawNum, 10);
  if (!isNaN(num)) return 10 + num;

  if (ROMAN_NUMERALS[rawNum]) {
    return 10 + ROMAN_NUMERALS[rawNum];
  }

  return 100;
};

/**
 * Detects orphan or corrupted dummy class names like "Class_8a2d0b05", "sec-A", etc.
 */
export function isGhostClassName(name?: string | null): boolean {
  if (!name) return true;
  const n = name.trim().toLowerCase();
  return n.startsWith("class_") || n.startsWith("sec-") || n.startsWith("undefined") || n.startsWith("null");
}

/**
 * Sorts class keys in natural school progression order
 */
export const sortClasses = (list: string[]): string[] => {
  return [...list].sort((a, b) => {
    const scoreA = classOrderScore(a);
    const scoreB = classOrderScore(b);
    if (scoreA !== scoreB) return scoreA - scoreB;
    return a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" });
  });
};

/**
 * Sorts class objects (with name & section) in natural school progression order
 */
export const sortClassObjects = <T extends { name: string; section?: string }>(list: T[]): T[] => {
  return [...list].sort((a, b) => {
    const scoreA = classOrderScore(a.name);
    const scoreB = classOrderScore(b.name);
    if (scoreA !== scoreB) return scoreA - scoreB;
    const cmp = a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: "base" });
    if (cmp !== 0) return cmp;
    return (a.section || "").localeCompare(b.section || "", undefined, { numeric: true, sensitivity: "base" });
  });
};

/**
 * Converts website/admission form labels (e.g. "Class 1", "L.K.G.", "U.K.G.", "Nursery / Playgroup")
 * into a canonical comparison key matching existing ERP Class rows (e.g. "1", "lkg", "ukg", "nursery").
 */
export function canonicalAdmissionClassName(rawClass: string): string {
  const cleaned = normalizeClassName(rawClass);
  const compact = cleaned.toLowerCase().replace(/\./g, "").replace(/\s+/g, " ").trim();
  if (!compact) return "";
  if (compact.includes("nursery")) return "Nursery";
  if (compact.includes("play")) return "Play";
  if (compact === "lkg" || compact.includes("lower kg")) return "LKG";
  if (compact === "ukg" || compact.includes("upper kg")) return "UKG";
  if (compact === "kg" || compact.includes("kindergarten")) return "KG";
  const numMatch = compact.match(/^(\d+)$/);
  if (numMatch) return numMatch[1];
  return cleaned;
}

/**
 * Finds an existing ERP Class row matching the requested admission class and section
 * without creating duplicates like "Class 1-A" alongside "1-A" or "L.K.G.-A" alongside "LKG-A".
 */
export function findMatchingClassRow<T extends { name: string; section: string }>(
  classes: T[],
  rawClassName: string,
  section: string
): T | undefined {
  const targetSection = normalizeSectionName(section).toLowerCase();
  const targetCanonical = canonicalAdmissionClassName(rawClassName).toLowerCase();
  const targetRaw = String(rawClassName || "").trim().toLowerCase();

  // 1. Exact name + section match (case-insensitive)
  const exact = classes.find(
    (c) =>
      c.name.trim().toLowerCase() === targetRaw &&
      normalizeSectionName(c.section).toLowerCase() === targetSection
  );
  if (exact) return exact;

  // 2. Canonical name + section match (handles "Class 1" <-> "1", "L.K.G." <-> "LKG", "Nursery / Playgroup" <-> "Nursery")
  const canonicalMatch = classes.find(
    (c) =>
      canonicalAdmissionClassName(c.name).toLowerCase() === targetCanonical &&
      normalizeSectionName(c.section).toLowerCase() === targetSection
  );
  if (canonicalMatch) return canonicalMatch;

  return undefined;
}

