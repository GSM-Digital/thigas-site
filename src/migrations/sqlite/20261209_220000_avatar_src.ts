import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

const NEXT = '/img/sobre/thiago-barreto-avatar.webp'
const PREV = '/img/sobre/thiago-barreto.webp'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.run(sql`UPDATE \`pages_images\` SET \`src\` = ${NEXT} WHERE \`key\` = 'page-i2' AND \`src\` = ${PREV}`)
  await db.run(sql`UPDATE \`site_images\` SET \`src\` = ${NEXT} WHERE \`key\` = 'page-i2' AND \`src\` = ${PREV}`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.run(sql`UPDATE \`pages_images\` SET \`src\` = ${PREV} WHERE \`key\` = 'page-i2' AND \`src\` = ${NEXT}`)
  await db.run(sql`UPDATE \`site_images\` SET \`src\` = ${PREV} WHERE \`key\` = 'page-i2' AND \`src\` = ${NEXT}`)
}
