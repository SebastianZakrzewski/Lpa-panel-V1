type DraftNumberFields = {
  children: string;
  teachingPeriods: string;
  groupCount: string;
  ageFrom: string;
  ageTo: string;
};

export function parseDraftNumbers(draft: DraftNumberFields) {
  const parseOptionalInt = (value: string): number | null => {
    const trimmed = value.trim();
    if (trimmed === "") {
      return null;
    }
    const n = Number(trimmed);
    return Number.isFinite(n) ? Math.trunc(n) : null;
  };

  return {
    children: parseOptionalInt(draft.children),
    teachingPeriods: parseOptionalInt(draft.teachingPeriods),
    groupCount: parseOptionalInt(draft.groupCount),
    ageFrom: parseOptionalInt(draft.ageFrom),
    ageTo: parseOptionalInt(draft.ageTo),
  };
}