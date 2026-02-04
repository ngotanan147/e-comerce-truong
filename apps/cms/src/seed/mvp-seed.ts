import fs from 'fs';
import path from 'path';

import type { Core, UID } from '@strapi/strapi';

type SeedCounts = {
  created: number;
  updated: number;
  skipped: number;
};

const SEED_MEDIA_NAME = 'seed-favicon.png';
const DEFAULT_FEATURED_HANDLES = [
  'evergreen-hoodie',
  'signature-cap',
  'linen-shirt',
  'city-backpack',
];

const parseBoolean = (value: string | undefined, defaultValue = false) => {
  if (value === undefined) {
    return defaultValue;
  }
  const normalized = value.trim().toLowerCase();
  return ['true', '1', 'yes', 'y', 'on'].includes(normalized);
};

const parseCsv = (value: string | undefined) =>
  value
    ? value
        .split(',')
        .map((entry) => entry.trim())
        .filter(Boolean)
    : [];

const mergeCounts = (target: SeedCounts, delta: Partial<SeedCounts>) => {
  target.created += delta.created ?? 0;
  target.updated += delta.updated ?? 0;
  target.skipped += delta.skipped ?? 0;
};

const ensureSeedMedia = async (strapi: Core.Strapi) => {
  const existing = await strapi.db
    .query('plugin::upload.file')
    .findOne({ where: { name: SEED_MEDIA_NAME } });

  if (existing) {
    return { media: existing, reused: true };
  }

  const filePath = path.join(strapi.dirs.app.root, 'favicon.png');
  const stats = await fs.promises.stat(filePath);
  const uploadService = strapi.plugin('upload').service('upload');

  const [uploaded] = await uploadService.upload({
    data: {
      fileInfo: {
        name: SEED_MEDIA_NAME,
        alternativeText: 'Seed media',
        caption: 'Seed media',
      },
    },
    files: {
      filepath: filePath,
      originalFilename: path.basename(filePath),
      mimetype: 'image/png',
      size: stats.size,
    },
  });

  return { media: uploaded, reused: false };
};

const upsertSingleType = async (
  strapi: Core.Strapi,
  uid: UID.ContentType,
  data: Record<string, unknown>,
  allowUpdate: boolean
) => {
  const existing = await strapi.db.query(uid).findOne({});
  if (!existing) {
    await strapi.db.query(uid).create({ data });
    return { created: 1, updated: 0, skipped: 0 };
  }

  if (!allowUpdate) {
    return { created: 0, updated: 0, skipped: 1 };
  }

  await strapi.db.query(uid).update({
    where: { id: existing.id },
    data,
  });
  return { created: 0, updated: 1, skipped: 0 };
};

const findDocument = async (
  strapi: Core.Strapi,
  uid: UID.ContentType,
  filters?: Record<string, unknown>
) => {
  const documentService = strapi.documents(uid);
  const publishedQuery: Record<string, unknown> = {
    status: 'published',
    limit: 1,
  };
  if (filters) {
    publishedQuery.filters = filters;
  }
  const published = await documentService.findMany(publishedQuery);
  if (published.length > 0) {
    return published[0];
  }

  const draftQuery: Record<string, unknown> = {
    status: 'draft',
    limit: 1,
  };
  if (filters) {
    draftQuery.filters = filters;
  }
  const draft = await documentService.findMany(draftQuery);
  return draft[0] ?? null;
};

const upsertDocument = async (
  strapi: Core.Strapi,
  uid: UID.ContentType,
  filters: Record<string, unknown> | undefined,
  data: Record<string, unknown>,
  allowUpdate: boolean
) => {
  const documentService = strapi.documents(uid);
  const existing = await findDocument(strapi, uid, filters);

  if (!existing) {
    await documentService.create({
      data,
      status: 'published',
    });
    return { created: 1, updated: 0, skipped: 0 };
  }

  if (!allowUpdate) {
    return { created: 0, updated: 0, skipped: 1 };
  }

  const documentId = (existing as { documentId?: string }).documentId;
  if (!documentId) {
    throw new Error(`Seed: Missing documentId for ${uid} update.`);
  }

  await documentService.update({
    documentId,
    data,
    status: 'published',
  });

  return { created: 0, updated: 1, skipped: 0 };
};

const blockParagraph = (text: string) => ({
  type: 'paragraph',
  children: [{ type: 'text', text }],
});

export const seedMvp = async (strapi: Core.Strapi) => {
  const allowUpdate = parseBoolean(process.env.SEED_MVP_ALLOW_UPDATE, false);
  const featuredHandles = parseCsv(process.env.SEED_FEATURED_PRODUCT_HANDLES);
  const resolvedHandles =
    featuredHandles.length > 0 ? featuredHandles : DEFAULT_FEATURED_HANDLES;

  while (resolvedHandles.length < 4) {
    resolvedHandles.push(
      DEFAULT_FEATURED_HANDLES[resolvedHandles.length % DEFAULT_FEATURED_HANDLES.length]
    );
  }

  strapi.log.info('[seed] Starting MVP seed.');

  const { media, reused } = await ensureSeedMedia(strapi);
  const seedFileId = media.id;

  const summary = {
    siteSetting: { created: 0, updated: 0, skipped: 0 } as SeedCounts,
    homePage: { created: 0, updated: 0, skipped: 0 } as SeedCounts,
    banners: { created: 0, updated: 0, skipped: 0 } as SeedCounts,
    staticPages: { created: 0, updated: 0, skipped: 0 } as SeedCounts,
  };

  const siteSettingData = {
    siteName: 'E-Commerce Store',
    logo: seedFileId,
    favicon: seedFileId,
    defaultSeo: {
      metaTitle: 'E-Commerce Store',
      metaDescription: 'Essentials for everyday life.',
      metaRobots: 'index, follow',
    },
    socialLinks: [
      { platform: 'facebook', url: 'https://facebook.com/ecommerce' },
      { platform: 'tiktok', url: 'https://tiktok.com/@ecommerce' },
      { platform: 'email', url: 'mailto:hello@ecommerce.local', label: 'hello@ecommerce.local' },
      { platform: 'website', url: 'https://ecommerce.local', label: 'Storefront' },
    ],
  };

  mergeCounts(
    summary.siteSetting,
    await upsertSingleType(
      strapi,
      'api::site-setting.site-setting',
      siteSettingData,
      allowUpdate
    )
  );

  const productRefs = resolvedHandles.map((handle, index) => ({
    product_handle: handle,
    order: index + 1,
  }));

  const homePageData = {
    title: 'Home',
    seo: {
      metaTitle: 'Home | E-Commerce Store',
      metaDescription: 'Discover featured essentials and seasonal favorites.',
      metaRobots: 'index, follow',
    },
    sections: [
      {
        __component: 'home.hero',
        eyebrow: 'New arrivals',
        headline: 'Elevate your daily essentials.',
        subheadline: 'Curated pieces designed for effortless living.',
        backgroundImage: seedFileId,
        primaryCta: {
          label: 'Shop now',
          url: '/shop',
          isExternal: false,
        },
        secondaryCta: {
          label: 'Learn more',
          url: '/about',
          isExternal: false,
        },
        alignment: 'center',
      },
      {
        __component: 'home.featured-products',
        title: 'Featured picks',
        description: 'Hand-selected highlights from the latest drop.',
        products: productRefs,
        layout: 'grid',
      },
      {
        __component: 'home.banner-slot',
        title: 'Seasonal offer',
        body: 'Limited-time savings on top-rated essentials.',
        image: seedFileId,
        cta: {
          label: 'Browse offers',
          url: '/collections/seasonal',
          isExternal: false,
        },
        backgroundColor: '#F5F1EA',
        alignment: 'center',
      },
    ],
  };

  mergeCounts(
    summary.homePage,
    await upsertDocument(
      strapi,
      'api::home-page.home-page',
      undefined,
      homePageData,
      allowUpdate
    )
  );

  const bannerSeeds = [
    {
      name: 'Home Top Banner 1',
      placement: 'home',
      image: seedFileId,
      altText: 'Seasonal banner',
      heading: 'Fresh spring styles',
      subheading: 'Light layers and new textures.',
      cta: { label: 'Shop new', url: '/collections/new', isExternal: false },
      isActive: true,
      priority: 10,
    },
    {
      name: 'Home Top Banner 2',
      placement: 'home',
      image: seedFileId,
      altText: 'Essentials banner',
      heading: 'Everyday essentials',
      subheading: 'Built for comfort and repeat wear.',
      cta: { label: 'View essentials', url: '/collections/essentials', isExternal: false },
      isActive: true,
      priority: 20,
    },
  ];

  for (const banner of bannerSeeds) {
    mergeCounts(
      summary.banners,
      await upsertDocument(
        strapi,
        'api::banner.banner',
        { name: banner.name, placement: banner.placement },
        banner,
        allowUpdate
      )
    );
  }

  const staticPageSeeds = [
    {
      title: 'About Us',
      slug: 'about',
      content: [
        blockParagraph(
          'We build essentials that help you move through every day with confidence.'
        ),
      ],
      seo: {
        metaTitle: 'About Us',
        metaDescription: 'Learn more about our mission and values.',
        metaRobots: 'index, follow',
      },
      heroImage: seedFileId,
      showInFooter: true,
      footerOrder: 1,
    },
    {
      title: 'Shipping & Returns Policy',
      slug: 'policy',
      content: [
        blockParagraph(
          'We offer flat-rate shipping and easy returns within 30 days of delivery.'
        ),
      ],
      seo: {
        metaTitle: 'Shipping & Returns Policy',
        metaDescription: 'Review shipping, returns, and refund guidelines.',
        metaRobots: 'index, follow',
      },
      showInFooter: true,
      footerOrder: 2,
    },
    {
      title: 'FAQ',
      slug: 'faq',
      content: [
        blockParagraph(
          'Find answers to common questions about orders, sizing, and care.'
        ),
      ],
      seo: {
        metaTitle: 'FAQ',
        metaDescription: 'Common questions about orders, sizing, and care.',
        metaRobots: 'index, follow',
      },
      showInFooter: true,
      footerOrder: 3,
    },
  ];

  for (const page of staticPageSeeds) {
    mergeCounts(
      summary.staticPages,
      await upsertDocument(
        strapi,
        'api::static-page.static-page',
        { slug: page.slug },
        page,
        allowUpdate
      )
    );
  }

  const mediaMessage = reused ? 'reused existing' : 'uploaded new';
  strapi.log.info(
    `[seed] Media ${mediaMessage} (${SEED_MEDIA_NAME}) [id=${seedFileId}].`
  );
  strapi.log.info(
    `[seed] Site Settings: created=${summary.siteSetting.created}, updated=${summary.siteSetting.updated}, skipped=${summary.siteSetting.skipped}.`
  );
  strapi.log.info(
    `[seed] Home Page: created=${summary.homePage.created}, updated=${summary.homePage.updated}, skipped=${summary.homePage.skipped}.`
  );
  strapi.log.info(
    `[seed] Banners: created=${summary.banners.created}, updated=${summary.banners.updated}, skipped=${summary.banners.skipped}.`
  );
  strapi.log.info(
    `[seed] Static Pages: created=${summary.staticPages.created}, updated=${summary.staticPages.updated}, skipped=${summary.staticPages.skipped}.`
  );
  strapi.log.info('[seed] MVP seed complete.');
};
