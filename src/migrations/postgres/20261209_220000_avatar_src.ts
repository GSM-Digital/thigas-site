import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/** Troca só o avatar redondo da prévia do WhatsApp. A foto 4:5 da seção Sobre continua no arquivo original. */
const NEXT = '/img/sobre/thiago-barreto-avatar.webp'
const PREV = '/img/sobre/thiago-barreto.webp'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    UPDATE "pages_images" SET "src" = ${NEXT} WHERE "key" = 'page-i2' AND "src" = ${PREV};
    UPDATE "site_images" SET "src" = ${NEXT} WHERE "key" = 'page-i2' AND "src" = ${PREV};
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    UPDATE "pages_images" SET "src" = ${PREV} WHERE "key" = 'page-i2' AND "src" = ${NEXT};
    UPDATE "site_images" SET "src" = ${PREV} WHERE "key" = 'page-i2' AND "src" = ${NEXT};
  `)
}
