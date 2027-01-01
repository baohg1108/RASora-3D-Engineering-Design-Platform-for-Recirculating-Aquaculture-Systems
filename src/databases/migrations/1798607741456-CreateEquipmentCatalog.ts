import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateEquipmentCatalog1798607741456 implements MigrationInterface {
  name = 'CreateEquipmentCatalog1798607741456';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."equipment_category" AS ENUM('culture_tank', 'mechanical_filter', 'biofilter', 'pump', 'aeration_oxygen', 'degassing_co2', 'skimmer', 'uv_sterilizer', 'pipe_fitting')`,
    );
    await queryRunner.query(
      `CREATE TABLE "equipment_catalog" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "vendor_id" uuid, "sku" character varying(100) NOT NULL, "name" character varying(200) NOT NULL, "category" "public"."equipment_category" NOT NULL, "length_m" numeric(8,3), "width_m" numeric(8,3), "height_m" numeric(8,3) NOT NULL, "model_3d_url" text, "thumbnail_url" text, "technical_specs" jsonb NOT NULL, "unit_price" numeric(15,2) NOT NULL, "currency" character varying(10) NOT NULL DEFAULT 'VND', "unit" character varying(30), "material" character varying(80), "is_corrosion_resistant" boolean NOT NULL DEFAULT false, "is_active" boolean NOT NULL DEFAULT true, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_7c4bbc5e54ed00c515f0c8879bf" UNIQUE ("sku"), CONSTRAINT "PK_92c999a3e999a6ec6a92a675771" PRIMARY KEY ("id"))`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "equipment_catalog"`);
    await queryRunner.query(`DROP TYPE "public"."equipment_category"`);
  }
}
