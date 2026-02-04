import type { Core } from '@strapi/strapi';

import { seedMvp } from './seed/mvp-seed';

export default {
  /**
   * An asynchronous register function that runs before
   * your application is initialized.
   *
   * This gives you an opportunity to extend code.
   */
  register(/* { strapi }: { strapi: Core.Strapi } */) {},

  /**
   * An asynchronous bootstrap function that runs before
   * your application gets started.
   *
   * This gives you an opportunity to set up your data model,
   * run jobs, or perform some special logic.
   */
  async bootstrap({ strapi }: { strapi: Core.Strapi }) {
    const shouldSeed = (process.env.SEED_MVP || '').toLowerCase() === 'true';
    if (!shouldSeed) {
      return;
    }

    try {
      await seedMvp(strapi);
    } catch (error) {
      strapi.log.error('[seed] MVP seeding failed.');
      strapi.log.error(error);
      throw error;
    }
  },
};
