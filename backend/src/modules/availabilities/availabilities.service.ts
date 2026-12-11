import { AvailabilityStatus, Prisma, VerificationStatus, Role, AccountStatus } from "@prisma/client";
import { prisma } from "../../config/prisma";
import { AppError } from "../../utils/app-error";
import {
  CreateAvailabilityInput,
  MyAvailabilityQuery,
  PublicAvailabilityQuery,
  UpdateAvailabilityInput,
} from "./availabilities.schemas";

function dateValue(value: string): Date {
  return new Date(`${value}T00:00:00.000Z`);
}

function dateString(value: Date): string {
  return value.toISOString().slice(0, 10);
}

function timeValue(value: string): Date {
  const [hour, minute] = value.split(":").map(Number);
  return new Date(Date.UTC(1970, 0, 1, hour, minute));
}

function timeString(value: Date): string {
  return `${String(value.getUTCHours()).padStart(2, "0")}:${String(value.getUTCMinutes()).padStart(2, "0")}`;
}

// Intervals overlap when the new slot starts before the existing one ends and ends after it starts.
export function slotsOverlap(
  newStart: string,
  newEnd: string,
  existingStart: string,
  existingEnd: string,
): boolean {
  return newStart < existingEnd && newEnd > existingStart;
}

function tunisNowParts(): { date: string; time: string } {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Tunis",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const value = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "";

  return {
    date: `${value("year")}-${value("month")}-${value("day")}`,
    time: `${value("hour")}:${value("minute")}`,
  };
}

export function isAvailabilityStartInPast(date: string, startTime: string): boolean {
  const now = tunisNowParts();
  return `${date} ${startTime}` <= `${now.date} ${now.time}`;
}

function publicFutureFilter(): Prisma.AvailabilityWhereInput {
  const now = tunisNowParts();
  const today = dateValue(now.date);
  return {
    OR: [
      { date: { gt: today } },
      { date: today, startTime: { gt: timeValue(now.time) } },
    ],
  };
}

function dateRangeFilter(from?: string, to?: string): Prisma.AvailabilityWhereInput | undefined {
  if (!from && !to) return undefined;
  return {
    date: {
      ...(from ? { gte: dateValue(from) } : {}),
      ...(to ? { lte: dateValue(to) } : {}),
    },
  };
}

function serializeAvailability<T extends { date: Date; startTime: Date; endTime: Date }>(
  availability: T,
) {
  return {
    ...availability,
    date: dateString(availability.date),
    startTime: timeString(availability.startTime),
    endTime: timeString(availability.endTime),
  };
}

function publicAvailabilityWhere(
  query: PublicAvailabilityQuery,
): Prisma.AvailabilityWhereInput {
  const range = dateRangeFilter(query.from, query.to);
  return {
    status: AvailabilityStatus.AVAILABLE,
    ...(query.psychologistId ? { psychologistId: query.psychologistId } : {}),
    psychologist: {
      is: {
        verificationStatus: VerificationStatus.VERIFIE,
        user: { is: { status: AccountStatus.ACTIVE, role: Role.PSYCHOLOGIST } },
      },
    },
    AND: [
      publicFutureFilter(),
      ...(range ? [range] : []),
    ],
  };
}

export async function listPublicAvailabilities(query: PublicAvailabilityQuery) {
  const items = await prisma.availability.findMany({
    where: publicAvailabilityWhere(query),
    orderBy: [{ date: "asc" }, { startTime: "asc" }],
  });
  return items.map(serializeAvailability);
}

export async function getPublicAvailability(id: string) {
  const availability = await prisma.availability.findFirst({
    where: { id, ...publicAvailabilityWhere({}) },
  });
  if (!availability) {
    throw new AppError(404, "Créneau disponible introuvable.");
  }
  return serializeAvailability(availability);
}

export async function listMyAvailabilities(
  userId: string,
  query: MyAvailabilityQuery,
) {
  const profile = await prisma.psychologistProfile.findUnique({
    where: { userId },
    select: { id: true },
  });
  if (!profile) {
    throw new AppError(404, "Profil psychologue introuvable.");
  }

  const range = dateRangeFilter(query.from, query.to);
  const items = await prisma.availability.findMany({
    where: {
      psychologistId: profile.id,
      ...(query.status ? { status: query.status } : {}),
      ...(range ?? {}),
    },
    orderBy: [{ date: "asc" }, { startTime: "asc" }],
  });
  return items.map(serializeAvailability);
}

export async function createAvailability(
  userId: string,
  input: CreateAvailabilityInput,
) {
  if (isAvailabilityStartInPast(input.date, input.startTime)) {
    throw new AppError(400, "La date et l'heure du créneau doivent être dans le futur.");
  }
  const profile = await psychologistProfile(userId);
  await ensureNoOverlap(profile.id, input.date, input.startTime, input.endTime);

  const created = await prisma.availability.create({
    data: {
      psychologistId: profile.id,
      date: dateValue(input.date),
      startTime: timeValue(input.startTime),
      endTime: timeValue(input.endTime),
      status: AvailabilityStatus.AVAILABLE,
    },
  });
  return serializeAvailability(created);
}

export async function updateAvailability(
  userId: string,
  id: string,
  input: UpdateAvailabilityInput,
) {
  const availability = await ownedAvailability(userId, id);
  await ensureEditable(availability);

  const date = input.date ?? dateString(availability.date);
  const startTime = input.startTime ?? timeString(availability.startTime);
  const endTime = input.endTime ?? timeString(availability.endTime);
  if (startTime >= endTime) {
    throw new AppError(400, "L'heure de fin doit être après l'heure de début.");
  }
  if (isAvailabilityStartInPast(date, startTime)) {
    throw new AppError(400, "La date et l'heure du créneau doivent être dans le futur.");
  }

  await ensureNoOverlap(availability.psychologistId, date, startTime, endTime, id);
  const updated = await prisma.availability.update({
    where: { id },
    data: {
      date: dateValue(date),
      startTime: timeValue(startTime),
      endTime: timeValue(endTime),
    },
  });
  return serializeAvailability(updated);
}

export async function deleteAvailability(userId: string, id: string): Promise<void> {
  const availability = await ownedAvailability(userId, id);
  await ensureEditable(availability);
  if (availability.appointments.length > 0) {
    throw new AppError(
      409,
      "Ce créneau est lié à des rendez-vous conservés dans l'historique et ne peut pas être supprimé.",
    );
  }
  await prisma.availability.delete({ where: { id } });
}

async function psychologistProfile(userId: string) {
  const profile = await prisma.psychologistProfile.findUnique({
    where: { userId },
    select: { id: true },
  });
  if (!profile) {
    throw new AppError(404, "Profil psychologue introuvable.");
  }
  return profile;
}

async function ownedAvailability(userId: string, id: string) {
  const availability = await prisma.availability.findUnique({
    where: { id },
    include: { appointments: { select: { status: true } } },
  });
  if (!availability) {
    throw new AppError(404, "Créneau introuvable.");
  }

  const profile = await psychologistProfile(userId);
  if (availability.psychologistId !== profile.id) {
    throw new AppError(403, "Vous ne pouvez gérer que vos propres créneaux.");
  }
  return availability;
}

async function ensureEditable(
  availability: Awaited<ReturnType<typeof ownedAvailability>>,
): Promise<void> {
  const hasActiveRequest = availability.appointments.some(
    ({ status }) => status === "PENDING" || status === "CONFIRMED",
  );
  if (availability.status === AvailabilityStatus.BOOKED || hasActiveRequest) {
    throw new AppError(409, "Un créneau réservé ou demandé ne peut pas être modifié ou supprimé.");
  }
}

async function ensureNoOverlap(
  psychologistId: string,
  date: string,
  startTime: string,
  endTime: string,
  excludeId?: string,
): Promise<void> {
  const existing = await prisma.availability.findMany({
    where: {
      psychologistId,
      date: dateValue(date),
      ...(excludeId ? { id: { not: excludeId } } : {}),
    },
    select: { startTime: true, endTime: true },
  });

  const overlaps = existing.some(
    (slot) =>
      slotsOverlap(
        startTime,
        endTime,
        timeString(slot.startTime),
        timeString(slot.endTime),
      ),
  );
  if (overlaps) {
    throw new AppError(409, "Ce créneau chevauche une autre disponibilité du même jour.");
  }
}
