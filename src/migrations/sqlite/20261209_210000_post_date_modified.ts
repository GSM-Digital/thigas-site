import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

/** Mesma coluna da migração do Postgres. No SQLite as datas ficam em texto, como `published_at`. */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`posts\` ADD \`date_modified\` text;`)
  await db.run(sql`ALTER TABLE \`_posts_v\` ADD \`version_date_modified\` text;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`posts\` DROP COLUMN \`date_modified\`;`)
  await db.run(sql`ALTER TABLE \`_posts_v\` DROP COLUMN \`version_date_modified\`;`)
}
