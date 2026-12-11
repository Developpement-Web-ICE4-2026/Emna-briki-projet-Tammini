ALTER TYPE "appointment_status" RENAME VALUE 'EN_ATTENTE' TO 'PENDING';
ALTER TYPE "appointment_status" RENAME VALUE 'CONFIRME' TO 'CONFIRMED';
ALTER TYPE "appointment_status" RENAME VALUE 'REFUSE' TO 'REFUSED';
ALTER TYPE "appointment_status" RENAME VALUE 'ANNULE' TO 'CANCELLED';
ALTER TYPE "appointment_status" RENAME VALUE 'TERMINE' TO 'COMPLETED';
ALTER TYPE "appointment_status" RENAME VALUE 'ABSENT' TO 'NO_SHOW';

DROP INDEX "appointments_availability_id_key";

CREATE INDEX "availabilities_psychologist_id_date_idx"
  ON "availabilities"("psychologist_id", "date");
CREATE INDEX "appointments_patient_id_idx"
  ON "appointments"("patient_id");
CREATE INDEX "appointments_psychologist_id_idx"
  ON "appointments"("psychologist_id");
CREATE INDEX "appointments_availability_id_idx"
  ON "appointments"("availability_id");
