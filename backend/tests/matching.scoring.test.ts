import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  MatchingCandidateForScore,
  MatchingPreferenceForScore,
  scoreMatch,
} from "../src/modules/matching/matching.scoring";

const preferences: MatchingPreferenceForScore = {
  concerns: [{ id: "anxiety", name: "Anxiété", specialtyIds: ["tcc", "clinical"] }],
  ageGroup: { id: "adults", name: "Adultes" },
  city: "Tunis",
  preferredLanguage: "FR",
  budgetMin: 50,
  budgetMax: 80,
};

const candidate: MatchingCandidateForScore = {
  concerns: [{ id: "anxiety", name: "Anxiété" }],
  specialties: [{ id: "tcc", name: "TCC" }],
  ageGroups: [{ id: "adults", name: "Adultes" }],
  city: "Tunis",
  languages: ["FR"],
  consultationPrice: 70,
};

describe("matching score", () => {
  it("calculates every matching criterion and the weighted total", () => {
    const result = scoreMatch(preferences, candidate);

    assert.deepEqual(result.details, {
      difficulties: 100,
      specialties: 50,
      age: 100,
      city: 100,
      language: 100,
      budget: 100,
    });
    assert.equal(result.score, 90);
    assert.ok(result.reasons.includes("Accompagne l'anxiété"));
    assert.ok(result.reasons.includes("Spécialité adaptée : TCC"));
    assert.ok(result.reasons.length <= 4);
  });

  it("gives a full difficulty score when all chosen concerns are supported", () => {
    const result = scoreMatch(
      { ...preferences, concerns: [{ id: "anxiety", name: "Anxiété", specialtyIds: [] }] },
      candidate,
    );
    assert.equal(result.details.difficulties, 100);
  });

  it("gives zero for unsupported concerns and age groups", () => {
    const result = scoreMatch(
      {
        ...preferences,
        concerns: [{ id: "sadness", name: "Tristesse", specialtyIds: [] }],
        ageGroup: { id: "children", name: "Enfants" },
      },
      candidate,
    );
    assert.equal(result.details.difficulties, 0);
    assert.equal(result.details.age, 0);
  });

  it("builds wanted specialties across concerns and scores a TCC-only candidate at 50", () => {
    const result = scoreMatch(
      {
        ...preferences,
        concerns: [
          { id: "insomnia", name: "Insomnie", specialtyIds: ["tcc"] },
          { id: "anxiety", name: "Anxiété", specialtyIds: ["tcc", "clinical"] },
        ],
      },
      { ...candidate, concerns: [{ id: "insomnia", name: "Insomnie" }, { id: "anxiety", name: "Anxiété" }] },
    );
    assert.equal(result.details.specialties, 50);
  });

  it("scores an empty wanted-specialty set as zero", () => {
    const result = scoreMatch(
      { ...preferences, concerns: [{ id: "anxiety", name: "Anxiété", specialtyIds: [] }] },
      candidate,
    );
    assert.equal(result.details.specialties, 0);
  });

  it("matches city names without case or accent differences", () => {
    const result = scoreMatch(
      { ...preferences, city: "  Sfax " },
      { ...candidate, city: "sfàx" },
    );
    assert.equal(result.details.city, 100);
    assert.ok(result.reasons.includes("Exerce à Sfax"));
  });

  it("scores the selected language only when spoken", () => {
    const languagePreferences = {
      ...preferences,
      concerns: [],
      ageGroup: null,
      city: null,
      budgetMin: null,
      budgetMax: null,
    };
    const languageCandidate = {
      ...candidate,
      concerns: [],
      specialties: [],
      ageGroups: [],
      city: null,
      consultationPrice: null,
    };
    const matching = scoreMatch(languagePreferences, languageCandidate);
    const notMatching = scoreMatch(languagePreferences, {
      ...languageCandidate,
      languages: ["AR", "EN"],
    });
    assert.equal(matching.details.language, 100);
    assert.ok(matching.reasons.includes("Parle français"));
    assert.equal(notMatching.details.language, 0);
  });

  it("scores a price within the selected budget at 100", () => {
    assert.equal(scoreMatch(preferences, candidate).details.budget, 100);
  });

  it("scores prices less than 20 percent above the maximum at 50", () => {
    const result = scoreMatch(
      {
        ...preferences,
        concerns: [],
        ageGroup: null,
        city: null,
        preferredLanguage: null,
      },
      {
        ...candidate,
        concerns: [],
        specialties: [],
        ageGroups: [],
        city: null,
        languages: [],
        consultationPrice: 95,
      },
    );
    assert.equal(result.details.budget, 50);
    assert.ok(result.reasons.includes("Tarif légèrement supérieur à votre budget"));
  });

  it("does not grant the partial budget score at the 20 percent boundary", () => {
    assert.equal(
      scoreMatch(preferences, { ...candidate, consultationPrice: 96 }).details.budget,
      0,
    );
  });

  it("scores open-ended upper budgets and rejects prices below the minimum", () => {
    const openEnded = scoreMatch(
      { ...preferences, budgetMin: 120, budgetMax: null },
      { ...candidate, consultationPrice: 150 },
    );
    const belowMinimum = scoreMatch(
      { ...preferences, budgetMin: 90, budgetMax: 120 },
      { ...candidate, consultationPrice: 80 },
    );
    assert.equal(openEnded.details.budget, 100);
    assert.equal(belowMinimum.details.budget, 0);
  });

  it("returns no more than four human-readable reasons", () => {
    const result = scoreMatch(preferences, candidate);
    assert.equal(result.reasons.length, 4);
  });
});
