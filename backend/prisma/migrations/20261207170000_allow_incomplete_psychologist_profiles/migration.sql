-- Allow a psychologist to complete professional details after registering.
ALTER TABLE "psychologist_profiles"
    ALTER COLUMN "consultation_price" DROP NOT NULL,
    ALTER COLUMN "city" DROP NOT NULL,
    ALTER COLUMN "office_address" DROP NOT NULL;
