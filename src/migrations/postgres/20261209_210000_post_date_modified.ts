import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * Data editorial do post, separada do `updated_at` (que o seed e as tarefas automáticas carimbam juntos).
 * `timestamp(3) with time zone` é o mesmo tipo de `published_at`: instante com fuso e milissegundos.
 * Sem índice: o sitemap lê os posts inteiros, não filtra por esta coluna.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "posts" ADD COLUMN "date_modified" timestamp(3) with time zone;
    ALTER TABLE "_posts_v" ADD COLUMN "version_date_modified" timestamp(3) with time zone;
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "posts" DROP COLUMN "date_modified";
    ALTER TABLE "_posts_v" DROP COLUMN "version_date_modified";
  `)
}
