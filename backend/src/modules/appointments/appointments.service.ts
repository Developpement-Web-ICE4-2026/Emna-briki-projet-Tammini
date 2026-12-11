import {
  AccountStatus,
  AppointmentStatus,
  AvailabilityStatus,
  Prisma,
  Role,
  VerificationStatus,
} from "@prisma/client";
import { prisma } from "../../config/prisma";
import { AppError } from "../../utils/app-error";
import { isAvailabilityStartInPast } from "../availabilities/availabilities.service";
import { AppointmentListQuery } from "./appointments.schemas";
import { canTransitionAppointment } from "./appointments.transitions";

function formatDate(value: Date): string {
  return value.toISOString().slice(0, 10);
}

function formatTime(value: Date): string {
  return `${String(value.getUTCHours()).padStart(2, "0")}:${String(value.getUTCMinutes()).padStart(2, "0")}`;
}

function appointmentSelect(role: Role): Prisma.AppointmentSelect {
  const select: Prisma.AppointmentSelect = {
    id: true,
    patientId: true,
    psychologistId: true,
    availabilityId: true,
    appointmentDate: true,
    status: true,
    createdAt: true,
    availability: {
      select: { date: true, startTime: true, endTime: true },
    },
  };

  if (role === Role.PATIENT || role === Role.ADMIN) {
    select.psychologist = {
      select: {
        id: true,
        photoUrl: true,
        city: true,
        officeAddress: true,
        user: { select: { firstName: true, lastName: true } },
      },
    };
  }
  if (role === Role.PSYCHOLOGIST || role === Role.ADMIN) {
    select.patient = {
      select: { firstName: true, lastName: true, phone: true },
    };
  }
  return select;
}

function serializeAppointment<T extends {
  availability: { date: Date; startTime: Date; endTime: Date };
}>(appointment: T) {
  return {
    ...appointment,
    availability: {
      ...appointment.availability,
      date: formatDate(appointment.availability.date),
      startTime: formatTime(appointment.availability.startTime),
      endTime: formatTime(appointment.availability.endTime),
    },
  };
}

async function getPsychologistProfileId(userId: string): Promise<string> {
  const profile = await prisma.psychologistProfile.findUnique({
    where: { userId },
    select: { id: true },
  });
  if (!profile) {
    throw new AppError(404, "Profil psychologue introuvable.");
  }
  return profile.id;
}

export async function bookAppointment(
  patientId: string,
  input: { availabilityId: string },
) {
  return prisma.$transaction(async (transaction) => {
    await transaction.$queryRaw<Array<{ id: string }>>`
      SELECT id FROM availabilities WHERE id = ${input.availabilityId} FOR UPDATE
    `;

    const availability = await transaction.availability.findUnique({
      where: { id: input.availabilityId },
      include: {
        psychologist: {
          select: {
            id: true,
            verificationStatus: true,
            user: { select: { status: true, role: true } },
          },
        },
      },
    });
    if (!availability) {
      throw new AppError(404, "Créneau introuvable.");
    }
    if (
      availability.status !== AvailabilityStatus.AVAILABLE ||
      availability.psychologist.verificationStatus !== VerificationStatus.VERIFIE ||
      availability.psychologist.user.status !== AccountStatus.ACTIVE ||
      availability.psychologist.user.role !== Role.PSYCHOLOGIST ||
      isAvailabilityStartInPast(formatDate(availability.date), formatTime(availability.startTime))
    ) {
      throw new AppError(409, "Ce créneau n'est plus disponible pour une demande.");
    }

    const duplicate = await transaction.appointment.findFirst({
      where: {
        patientId,
        availabilityId: availability.id,
        status: { in: [AppointmentStatus.PENDING, AppointmentStatus.CONFIRMED] },
      },
      select: { id: true },
    });
    if (duplicate) {
      throw new AppError(409, "Vous avez déjà un rendez-vous actif pour ce créneau.");
    }

    const date = formatDate(availability.date);
    const time = formatTime(availability.startTime);
    return transaction.appointment.create({
      data: {
        patientId,
        psychologistId: availability.psychologistId,
        availabilityId: availability.id,
        appointmentDate: new Date(`${date}T${time}:00`),
      },
      select: appointmentSelect(Role.PATIENT),
    }).then(serializeAppointment);
  });
}

export async function listAppointments(
  userId: string,
  role: Role,
  query: AppointmentListQuery,
) {
  const now = new Date();
  const where: Prisma.AppointmentWhereInput = {
    ...(role === Role.PATIENT ? { patientId: userId } : {}),
    ...(role === Role.PSYCHOLOGIST
      ? { psychologistId: await getPsychologistProfileId(userId) }
      : {}),
    ...(query.status ? { status: query.status } : {}),
    appointmentDate:
      query.scope === "upcoming" ? { gte: now } : { lt: now },
  };
  const page = Number(query.page);
  const limit = Number(query.limit);
  const skip = (page - 1) * limit;
  const [items, total] = await prisma.$transaction([
    prisma.appointment.findMany({
      where,
      select: appointmentSelect(role),
      orderBy: { appointmentDate: query.scope === "upcoming" ? "asc" : "desc" },
      skip,
      take: limit,
    }),
    prisma.appointment.count({ where }),
  ]);
  return {
    items: items.map(serializeAppointment),
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

export async function getAppointment(id: string, userId: string, role: Role) {
  const appointment = await prisma.appointment.findUnique({
    where: { id },
    select: { id: true, patientId: true, psychologistId: true },
  });
  if (!appointment) {
    throw new AppError(404, "Rendez-vous introuvable.");
  }
  await ensureParticipant(appointment, userId, role);

  const detail = await prisma.appointment.findUniqueOrThrow({
    where: { id },
    select: appointmentSelect(role),
  });
  return serializeAppointment(detail);
}

export async function updateAppointmentStatus(
  id: string,
  userId: string,
  role: Role,
  nextStatus: AppointmentStatus,
) {
  return prisma.$transaction(async (transaction) => {
    const initial = await transaction.appointment.findUnique({
      where: { id },
      select: { id: true, availabilityId: true },
    });
    if (!initial) {
      throw new AppError(404, "Rendez-vous introuvable.");
    }

    await transaction.$queryRaw<Array<{ id: string }>>`
      SELECT id FROM availabilities WHERE id = ${initial.availabilityId} FOR UPDATE
    `;

    const appointment = await transaction.appointment.findUnique({
      where: { id },
      select: {
        id: true,
        patientId: true,
        psychologistId: true,
        availabilityId: true,
        appointmentDate: true,
        status: true,
      },
    });
    if (!appointment) {
      throw new AppError(404, "Rendez-vous introuvable.");
    }
    await ensureParticipant(appointment, userId, role, transaction);
    if (!canTransitionAppointment(appointment.status, nextStatus, role)) {
      throw new AppError(409, "Cette transition de statut n'est pas autorisée.");
    }

    if (
      (nextStatus === AppointmentStatus.COMPLETED ||
        nextStatus === AppointmentStatus.NO_SHOW) &&
      appointment.appointmentDate > new Date()
    ) {
      throw new AppError(409, "Le rendez-vous ne peut être clôturé qu'après son heure de début.");
    }

    if (nextStatus === AppointmentStatus.CONFIRMED) {
      const availability = await transaction.availability.findUnique({
        where: { id: appointment.availabilityId },
        select: { status: true, date: true, startTime: true },
      });
      if (!availability || availability.status !== AvailabilityStatus.AVAILABLE) {
        throw new AppError(409, "Ce créneau a déjà été réservé.");
      }
      if (isAvailabilityStartInPast(formatDate(availability.date), formatTime(availability.startTime))) {
        throw new AppError(409, "Un créneau passé ne peut pas être confirmé.");
      }

      await transaction.availability.update({
        where: { id: appointment.availabilityId },
        data: { status: AvailabilityStatus.BOOKED },
      });
      await transaction.appointment.update({
        where: { id },
        data: { status: AppointmentStatus.CONFIRMED },
      });
      await transaction.appointment.updateMany({
        where: {
          availabilityId: appointment.availabilityId,
          id: { not: id },
          status: AppointmentStatus.PENDING,
        },
        data: { status: AppointmentStatus.REFUSED },
      });
    } else {
      await transaction.appointment.update({
        where: { id },
        data: { status: nextStatus },
      });
      if (
        appointment.status === AppointmentStatus.CONFIRMED &&
        nextStatus === AppointmentStatus.CANCELLED
      ) {
        await transaction.availability.update({
          where: { id: appointment.availabilityId },
          data: { status: AvailabilityStatus.AVAILABLE },
        });
      }
    }

    const updated = await transaction.appointment.findUniqueOrThrow({
      where: { id },
      select: appointmentSelect(role),
    });
    return serializeAppointment(updated);
  });
}

async function ensureParticipant(
  appointment: { patientId: string; psychologistId: string },
  userId: string,
  role: Role,
  transaction?: Prisma.TransactionClient,
): Promise<void> {
  if (role === Role.ADMIN) return;
  if (role === Role.PATIENT && appointment.patientId === userId) return;
  if (role === Role.PSYCHOLOGIST) {
    const profile = await (transaction ?? prisma).psychologistProfile.findUnique({
      where: { userId },
      select: { id: true },
    });
    if (!profile) {
      throw new AppError(404, "Profil psychologue introuvable.");
    }
    if (profile.id === appointment.psychologistId) return;
  }
  throw new AppError(403, "Vous ne participez pas à ce rendez-vous.");
}
