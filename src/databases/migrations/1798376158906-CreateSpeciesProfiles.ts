import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateSpeciesProfiles1798376158906 implements MigrationInterface {
  name = 'CreateSpeciesProfiles1798376158906';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."water_type" AS ENUM('FRESHWATER', 'BRACKISH', 'MARINE')`,
    );
    await queryRunner.query(
      `CREATE TABLE "species_profiles" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "code" character varying(50) NOT NULL, "name_vi" character varying(150) NOT NULL, "name_en" character varying(150) NOT NULL, "scientific_name" character varying(150), "water_type" "public"."water_type" NOT NULL, "optimal_temp_min_c" numeric(5,2) NOT NULL, "optimal_temp_max_c" numeric(5,2) NOT NULL, "optimal_ph_min" numeric(4,2) NOT NULL, "optimal_ph_max" numeric(4,2) NOT NULL, "salinity_min_ppt" numeric(5,2), "salinity_max_ppt" numeric(5,2), "optimal_alkalinity_min_mg_l" numeric(6,2), "optimal_alkalinity_max_mg_l" numeric(6,2), "max_tan_mg_l" numeric(6,3) NOT NULL, "max_tss_mg_l" numeric(6,2) NOT NULL, "min_do_mg_l" numeric(6,3) NOT NULL, "max_co2_mg_l" numeric(6,3) NOT NULL, "default_stocking_density_kg_m3" numeric(8,2) NOT NULL, "default_fcr" numeric(4,2) NOT NULL, "tan_excretion_g_per_kg_feed" numeric(8,3) NOT NULL, "tss_production_g_per_kg_feed" numeric(8,3) NOT NULL, "o2_consumption_g_per_kg_feed" numeric(8,3) NOT NULL, "co2_production_g_per_kg_feed" numeric(8,3) NOT NULL, "extra_bio_params" jsonb, "is_active" boolean NOT NULL DEFAULT true, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_8cd77467a57d614e95c7d7c9f70" UNIQUE ("code"), CONSTRAINT "PK_47a9e6270ab306d0fb9d0f2168b" PRIMARY KEY ("id"))`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "species_profiles"`);
    await queryRunner.query(`DROP TYPE "public"."water_type"`);
  }
}
