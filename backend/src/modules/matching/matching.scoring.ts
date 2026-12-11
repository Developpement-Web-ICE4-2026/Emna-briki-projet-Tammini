export const MATCHING_SCORE_WEIGHTS = {
  difficulties: 0.3,
  specialties: 0.2,
  age: 0.15,
  city: 0.15,
  language: 0.1,
  budget: 0.1,
} as const;

export type MatchingLanguage = "AR" | "FR" | "EN";

export interface MatchingPreferenceForScore {
  concerns: readonly {
    id: string;
    name: string;
    specialtyIds: readonly string[];
  }[];
  ageGroup: { id: string; name: string } | null;
  city: string | null;
  preferredLanguage: MatchingLanguage | null;
  budgetMin: number | null;
  budgetMax: number | null;
}

export interface MatchingCandidateForScore {
  concerns: readonly { id: string; name: string }[];
  specialties: readonly { id: string; name: string }[];
  ageGroups: readonly { id: string; name: string }[];
  city: string | null;
  languages: readonly MatchingLanguage[];
  consultationPrice: number | null;
}

export interface MatchingScoreDetails {
  difficulties: number;
  specialties: number;
  age: number;
  city: number;
  language: number;
  budget: number;
}

export interface MatchingScoreResult {
  score: number;
  details: MatchingScoreDetails;
  reasons: string[];
}

const languageNames: Record<MatchingLanguage, string> = {
  AR: "arabe",
  FR: "français",
  EN: "anglais",
};

export function scoreMatch(
  preferences: MatchingPreferenceForScore,
  candidate: MatchingCandidateForScore,
): MatchingScoreResult {
  const patientConcerns = [
    ...new Map(preferences.concerns.map((concern) => [concern.id, concern])).values(),
  ];
  const patientConcernIds = new Set(patientConcerns.map(({ id }) => id));
  const candidateConcernIds = new Set(candidate.concerns.map(({ id }) => id));
  const matchedConcerns = patientConcerns.filter(({ id }) =>
    candidateConcernIds.has(id),
  );
  const difficulties = patientConcernIds.size
    ? (matchedConcerns.length / patientConcernIds.size) * 100
    : 0;

  const wantedSpecialtyIds = new Set(
    patientConcerns.flatMap(({ specialtyIds }) => specialtyIds),
  );
  const candidateSpecialties = new Map(
    candidate.specialties.map((specialty) => [specialty.id, specialty]),
  );
  const matchedSpecialties = [...wantedSpecialtyIds]
    .map((id) => candidateSpecialties.get(id))
    .filter((specialty) => specialty !== undefined);
  const specialties = wantedSpecialtyIds.size
    ? (matchedSpecialties.length / wantedSpecialtyIds.size) * 100
    : 0;

  const age =
    preferences.ageGroup &&
    candidate.ageGroups.some(({ id }) => id === preferences.ageGroup?.id)
      ? 100
      : 0;
  const city =
    preferences.city &&
    candidate.city &&
    normalizeCity(preferences.city) === normalizeCity(candidate.city)
      ? 100
      : 0;
  const language =
    preferences.preferredLanguage &&
    candidate.languages.includes(preferences.preferredLanguage)
      ? 100
      : 0;
  const budget = budgetScore(
    candidate.consultationPrice,
    preferences.budgetMin,
    preferences.budgetMax,
  );

  const details: MatchingScoreDetails = {
    difficulties,
    specialties,
    age,
    city,
    language,
    budget,
  };
  const score = Math.round(
    details.difficulties * MATCHING_SCORE_WEIGHTS.difficulties +
      details.specialties * MATCHING_SCORE_WEIGHTS.specialties +
      details.age * MATCHING_SCORE_WEIGHTS.age +
      details.city * MATCHING_SCORE_WEIGHTS.city +
      details.language * MATCHING_SCORE_WEIGHTS.language +
      details.budget * MATCHING_SCORE_WEIGHTS.budget,
  );

  return {
    score,
    details,
    reasons: buildReasons(details, preferences, matchedConcerns, matchedSpecialties),
  };
}

function budgetScore(
  price: number | null,
  budgetMin: number | null,
  budgetMax: number | null,
): number {
  if (price === null) return 0;

  const minimum = budgetMin ?? 0;
  if (price >= minimum && (budgetMax === null || price <= budgetMax)) return 100;
  if (
    budgetMax !== null &&
    budgetMax > 0 &&
    price > budgetMax &&
    (price - budgetMax) / budgetMax < 0.2
  ) {
    return 50;
  }
  return 0;
}

function normalizeCity(city: string): string {
  return city
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .trim()
    .replace(/\s+/g, " ")
    .toLocaleLowerCase("fr");
}

function buildReasons(
  details: MatchingScoreDetails,
  preferences: MatchingPreferenceForScore,
  matchedConcerns: readonly { id: string; name: string }[],
  matchedSpecialties: readonly { id: string; name: string }[],
): string[] {
  const reasons: string[] = [];

  if (details.difficulties > 0 && matchedConcerns.length > 0) {
    reasons.push(
      `Accompagne ${matchedConcerns.map(({ name }) => formatConcernName(name)).join(" et ")}`,
    );
  }
  if (details.specialties > 0 && matchedSpecialties.length > 0) {
    reasons.push(
      `Spécialité adaptée : ${matchedSpecialties.map(({ name }) => name).join(", ")}`,
    );
  }
  if (details.age > 0 && preferences.ageGroup) {
    reasons.push(`Accompagne les ${preferences.ageGroup.name.toLocaleLowerCase("fr")}`);
  }
  if (details.city > 0 && preferences.city) {
    reasons.push(`Exerce à ${preferences.city.trim()}`);
  }
  if (details.language > 0 && preferences.preferredLanguage) {
    reasons.push(`Parle ${languageNames[preferences.preferredLanguage]}`);
  }
  if (details.budget === 100) reasons.push("Tarif dans votre budget");
  else if (details.budget === 50) reasons.push("Tarif légèrement supérieur à votre budget");

  return reasons.slice(0, 4);
}

function formatConcernName(name: string): string {
  const lowerName = name.toLocaleLowerCase("fr");
  if (/^[aeiouyàâäéèêëîïôöùûü]/u.test(lowerName)) return `l'${lowerName}`;
  if (/^(relations|difficultés)/u.test(lowerName)) return `les ${lowerName}`;
  if (/^(tristesse|confiance|pression)/u.test(lowerName)) return `la ${lowerName}`;
  return `le ${lowerName}`;
}
