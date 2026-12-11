import {
  AccountStatus,
  AppointmentStatus,
  Role,
  VerificationStatus,
} from "@prisma/client";
import { prisma } from "../../config/prisma";

export async function getAdminStatistics() {
  // Group-by queries return aggregate values without loading personal records.
  const [userGroups, psychologistGroups, appointmentGroups, reviewGroups] =
    await Promise.all([
      prisma.user.groupBy({
        by: ["role", "status"],
        _count: { _all: true },
      }),
      prisma.psychologistProfile.groupBy({
        by: ["verificationStatus"],
        _count: { _all: true },
      }),
      prisma.appointment.groupBy({
        by: ["status"],
        _count: { _all: true },
      }),
      prisma.review.groupBy({
        by: ["isHidden"],
        _count: { _all: true },
        _avg: { rating: true },
      }),
    ]);

  const users = userGroups.reduce(
    (counts, group) => {
      const count = group._count._all;
      counts.total += count;
      if (group.role === Role.PATIENT) counts.patients += count;
      if (group.role === Role.PSYCHOLOGIST) counts.psychologists += count;
      if (group.status === AccountStatus.SUSPENDED)
        counts.suspendedAccounts += count;
      return counts;
    },
    { total: 0, patients: 0, psychologists: 0, suspendedAccounts: 0 },
  );

  const psychologistsByStatus: Record<VerificationStatus, number> = {
    [VerificationStatus.EN_ATTENTE]: 0,
    [VerificationStatus.VERIFIE]: 0,
    [VerificationStatus.REFUSE]: 0,
    [VerificationStatus.A_COMPLETER]: 0,
  };
  for (const group of psychologistGroups) {
    psychologistsByStatus[group.verificationStatus] = group._count._all;
  }

  const appointmentsByStatus: Record<AppointmentStatus, number> = {
    [AppointmentStatus.PENDING]: 0,
    [AppointmentStatus.CONFIRMED]: 0,
    [AppointmentStatus.REFUSED]: 0,
    [AppointmentStatus.CANCELLED]: 0,
    [AppointmentStatus.COMPLETED]: 0,
    [AppointmentStatus.NO_SHOW]: 0,
  };
  for (const group of appointmentGroups) {
    appointmentsByStatus[group.status] = group._count._all;
  }

  const visibleReviews = reviewGroups.find((group) => !group.isHidden);
  const hiddenReviews = reviewGroups.find((group) => group.isHidden);
  const averageRating = visibleReviews?._avg.rating ?? null;

  return {
    users,
    psychologists: {
      pending: psychologistsByStatus[VerificationStatus.EN_ATTENTE],
      verified: psychologistsByStatus[VerificationStatus.VERIFIE],
      refused: psychologistsByStatus[VerificationStatus.REFUSE],
      toComplete: psychologistsByStatus[VerificationStatus.A_COMPLETER],
    },
    appointments: {
      total: Object.values(appointmentsByStatus).reduce(
        (total, count) => total + count,
        0,
      ),
      byStatus: appointmentsByStatus,
    },
    reviews: {
      totalVisible: visibleReviews?._count._all ?? 0,
      totalHidden: hiddenReviews?._count._all ?? 0,
      averageRating:
        averageRating === null ? null : Math.round(averageRating * 10) / 10,
    },
  };
}
