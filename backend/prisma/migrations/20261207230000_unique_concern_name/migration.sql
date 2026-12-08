DROP INDEX "concerns_category_id_name_key";

CREATE UNIQUE INDEX "concerns_name_key" ON "concerns"("name");

ALTER TABLE "psychologist_specialties"
  DROP CONSTRAINT "psychologist_specialties_specialty_id_fkey",
  ADD CONSTRAINT "psychologist_specialties_specialty_id_fkey"
    FOREIGN KEY ("specialty_id") REFERENCES "specialties"("id")
    ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "concerns"
  DROP CONSTRAINT "concerns_category_id_fkey",
  ADD CONSTRAINT "concerns_category_id_fkey"
    FOREIGN KEY ("category_id") REFERENCES "concern_categories"("id")
    ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "concern_specialties"
  DROP CONSTRAINT "concern_specialties_concern_id_fkey",
  ADD CONSTRAINT "concern_specialties_concern_id_fkey"
    FOREIGN KEY ("concern_id") REFERENCES "concerns"("id")
    ON DELETE RESTRICT ON UPDATE CASCADE,
  DROP CONSTRAINT "concern_specialties_specialty_id_fkey",
  ADD CONSTRAINT "concern_specialties_specialty_id_fkey"
    FOREIGN KEY ("specialty_id") REFERENCES "specialties"("id")
    ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "psychologist_concerns"
  DROP CONSTRAINT "psychologist_concerns_concern_id_fkey",
  ADD CONSTRAINT "psychologist_concerns_concern_id_fkey"
    FOREIGN KEY ("concern_id") REFERENCES "concerns"("id")
    ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "psychologist_age_groups"
  DROP CONSTRAINT "psychologist_age_groups_age_group_id_fkey",
  ADD CONSTRAINT "psychologist_age_groups_age_group_id_fkey"
    FOREIGN KEY ("age_group_id") REFERENCES "age_groups"("id")
    ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "match_preference_concerns"
  DROP CONSTRAINT "match_preference_concerns_concern_id_fkey",
  ADD CONSTRAINT "match_preference_concerns_concern_id_fkey"
    FOREIGN KEY ("concern_id") REFERENCES "concerns"("id")
    ON DELETE RESTRICT ON UPDATE CASCADE;
