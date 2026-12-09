import * as migration_20261005_211441_initial from './20261005_211441_initial';
import * as migration_20261209_210000_post_date_modified from './20261209_210000_post_date_modified';
import * as migration_20261209_211500_post_faq from './20261209_211500_post_faq';
import * as migration_20261209_220000_avatar_src from './20261209_220000_avatar_src';

export const migrations = [
  {
    up: migration_20261005_211441_initial.up,
    down: migration_20261005_211441_initial.down,
    name: '20261005_211441_initial'
  },
  {
    up: migration_20261209_210000_post_date_modified.up,
    down: migration_20261209_210000_post_date_modified.down,
    name: '20261209_210000_post_date_modified'
  },
  {
    up: migration_20261209_211500_post_faq.up,
    down: migration_20261209_211500_post_faq.down,
    name: '20261209_211500_post_faq'
  },
  {
    up: migration_20261209_220000_avatar_src.up,
    down: migration_20261209_220000_avatar_src.down,
    name: '20261209_220000_avatar_src'
  },
];
