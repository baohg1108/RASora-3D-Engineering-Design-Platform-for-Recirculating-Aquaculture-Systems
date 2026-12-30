import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateUserTable1798448428926 implements MigrationInterface {
  name = 'CreateUserTable1798448428926';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."user_role" AS ENUM('admin', 'head_design', 'design', 'user')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."auth_provider" AS ENUM('google', 'local')`,
    );
    await queryRunner.query(
      `CREATE TABLE "users" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "email" character varying(255) NOT NULL, "password_hash" character varying(255), "full_name" character varying(150) NOT NULL, "phone" character varying(20), "avatar_url" text, "role" "public"."user_role" NOT NULL DEFAULT 'user', "provider" "public"."auth_provider" NOT NULL DEFAULT 'local', "google_id" character varying(255), "email_verified_at" TIMESTAMP WITH TIME ZONE, "is_active" boolean NOT NULL DEFAULT true, "last_login_at" TIMESTAMP WITH TIME ZONE, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE ("email"), CONSTRAINT "UQ_0bd5012aeb82628e07f6a1be53b" UNIQUE ("google_id"), CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id"))`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "users"`);
    await queryRunner.query(`DROP TYPE "public"."auth_provider"`);
    await queryRunner.query(`DROP TYPE "public"."user_role"`);
  }
}
