export interface ReviewRatingGroup {
  appointmentId: string;
  isHidden: boolean;
  averageRating: number | null;
  count: number;
}

export interface PsychologistRatingSummary {
  averageRating: number | null;
  reviewCount: number;
}

export function roundAverageRating(average: number | null): number | null {
  return average === null ? null : Math.round(average * 10) / 10;
}

export function summarizeReviewGroups(
  groups: readonly ReviewRatingGroup[],
  psychologistByAppointment: ReadonlyMap<string, string>,
): Map<string, PsychologistRatingSummary> {
  const totals = new Map<string, { sum: number; count: number }>();

  for (const group of groups) {
    if (group.isHidden || group.averageRating === null || group.count === 0) continue;

    const psychologistId = psychologistByAppointment.get(group.appointmentId);
    if (!psychologistId) continue;

    const total = totals.get(psychologistId) ?? { sum: 0, count: 0 };
    total.sum += group.averageRating * group.count;
    total.count += group.count;
    totals.set(psychologistId, total);
  }

  return new Map(
    [...totals.entries()].map(([psychologistId, total]) => [
      psychologistId,
      {
        averageRating: roundAverageRating(total.sum / total.count),
        reviewCount: total.count,
      },
    ]),
  );
}
