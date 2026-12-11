import {
  AccountStatus,
  Prisma,
  Role,
  VerificationStatus,
} from "@prisma/client";
import { prisma } from "../../config/prisma";
import { AppError } from "../../utils/app-error";
import { ReviewListQuery } from "./reviews.schemas";
import {
  assertReviewCanBeDeleted,
  assertOwnCompletedAppointment,
  assertReviewDoesNotExist,
} from "./reviews.rules";
import { roundAverageRating } from "./reviews.rating";

const publicReviewWhere = (psychologistId: string): Prisma.ReviewWhereInput => ({
  isHidden: false,
  appointment: { is: { psychologistId } },
});

function getPatientDisplayName(firstName: string, lastName: string): string {
  return `${firstName} ${lastName.charAt(0).toUpperCase()}.`;
}

function getPageValues(query: ReviewListQuery) {
  const page = Number(query.page);
  const limit = Number(query.limit);
  return { page, limit, skip: (page - 1) * limit };
}

async function ensurePublicPsychologistExists(id: string): Promise<void> {
  const profile = await prisma.psychologistProfile.findFirst({
    where: {
      id,
      verificationStatus: VerificationStatus.VERIFIE,
      user: { status: AccountStatus.ACTIVE, role: Role.PSYCHOLOGIST },
    },
    select: { id: true },
  });
  if (!profile) {
    throw new AppError(404, "Profil psychologue introuvable.");
  }
}

async function listVisibleReviews(
  where: Prisma.ReviewWhereInput,
  query: ReviewListQuery,
) {
  const { page, limit, skip } = getPageValues(query);
  const [reviews, aggregate] = await prisma.$transaction([
    prisma.review.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
      select: {
        id: true,
        appointmentId: true,
        rating: true,
        comment: true,
        createdAt: true,
        appointment: {
          select: {
            appointmentDate: true,
            patient: { select: { firstName: true, lastName: true } },
          },
        },
      },
    }),
    prisma.review.aggregate({
      where,
      _avg: { rating: true },
      _count: { _all: true },
    }),
  ]);

  return {
    items: reviews.map(({ appointment, ...review }) => ({
      ...review,
      patientName: getPatientDisplayName(
        appointment.patient.firstName,
        appointment.patient.lastName,
      ),
      appointmentDate: appointment.appointmentDate,
    })),
    meta: {
      total: aggregate._count._all,
      page,
      limit,
      totalPages: Math.ceil(aggregate._count._all / limit),
      averageRating: roundAverageRating(aggregate._avg.rating),
      reviewCount: aggregate._count._all,
    },
  };
}

export async function createReview(
  patientId: string,
  input: { appointmentId: string; rating: number; comment?: string },
) {
  try {
    return await prisma.$transaction(async (transaction) => {
      const appointment = await transaction.appointment.findUnique({
        where: { id: input.appointmentId },
        select: { patientId: true, status: true },
      });
      assertOwnCompletedAppointment(appointment, patientId);

      const existing = await transaction.review.findUnique({
        where: { appointmentId: input.appointmentId },
        select: { id: true },
      });
      assertReviewDoesNotExist(existing !== null);

      return transaction.review.create({
        data: {
          appointmentId: input.appointmentId,
          rating: input.rating,
          comment: input.comment ?? null,
        },
        select: {
          id: true,
          appointmentId: true,
          rating: true,
          comment: true,
          isHidden: true,
          createdAt: true,
        },
      });
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new AppError(409, "Vous avez déjà laissé un avis pour ce rendez-vous.");
    }
    throw error;
  }
}

export async function deleteReview(patientId: string, reviewId: string): Promise<void> {
  const review = await prisma.review.findUnique({
    where: { id: reviewId },
    select: {
      isHidden: true,
      appointment: { select: { patientId: true } },
    },
  });
  assertReviewCanBeDeleted(review, patientId);

  // Ratings are aggregated from visible reviews at read time, so deletion updates the next read automatically.
  try {
    await prisma.review.delete({ where: { id: reviewId } });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      throw new AppError(404, "Avis introuvable.");
    }
    throw error;
  }
}

export async function listMyReviews(patientId: string) {
  const reviews = await prisma.review.findMany({
    where: { appointment: { is: { patientId } } },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      appointmentId: true,
      rating: true,
      comment: true,
      isHidden: true,
      createdAt: true,
      appointment: {
        select: {
          appointmentDate: true,
          status: true,
          psychologist: {
            select: {
              id: true,
              city: true,
              photoUrl: true,
              user: { select: { firstName: true, lastName: true } },
            },
          },
        },
      },
    },
  });

  return reviews.map(({ appointment, ...review }) => {
    const { user, ...psychologist } = appointment.psychologist;
    return {
      ...review,
      appointmentDate: appointment.appointmentDate,
      appointmentStatus: appointment.status,
      psychologist: {
        ...psychologist,
        firstName: user.firstName,
        lastName: user.lastName,
      },
    };
  });
}

export async function listReceivedReviews(
  userId: string,
  query: ReviewListQuery,
) {
  const profile = await prisma.psychologistProfile.findUnique({
    where: { userId },
    select: { id: true },
  });
  if (!profile) {
    throw new AppError(404, "Profil psychologue introuvable.");
  }

  return listVisibleReviews(publicReviewWhere(profile.id), query);
}

export async function listPsychologistReviews(
  psychologistId: string,
  query: ReviewListQuery,
) {
  await ensurePublicPsychologistExists(psychologistId);
  return listVisibleReviews(publicReviewWhere(psychologistId), query);
}
