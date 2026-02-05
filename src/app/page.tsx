import Image from "next/image";
import Link from "next/link";

import { getBanners, getHomePage, resolveCmsUrl } from "../lib/cms";

export const dynamic = "force-dynamic";

type CmsLink = {
  label?: string | null;
  url?: string | null;
  isExternal?: boolean | null;
  openInNewTab?: boolean | null;
};

type CmsMedia = {
  data?: {
    attributes?: {
      url?: string | null;
      alternativeText?: string | null;
      width?: number | null;
      height?: number | null;
    } | null;
  } | null;
} | null;

type CmsBlock = {
  type?: string | null;
  children?: Array<{ text?: string | null } | null> | null;
} | null;

type CmsBanner = {
  id: number;
  attributes?: {
    name?: string | null;
    placement?: string | null;
    image?: CmsMedia;
    mobileImage?: CmsMedia;
    altText?: string | null;
    heading?: string | null;
    subheading?: string | null;
    cta?: CmsLink | null;
    isActive?: boolean | null;
    priority?: number | null;
    startAt?: string | null;
    endAt?: string | null;
    updatedAt?: string | null;
  } | null;
};

type CmsHeroSection = {
  __component: "home.hero";
  eyebrow?: string | null;
  headline?: string | null;
  subheadline?: string | null;
  backgroundImage?: CmsMedia;
  primaryCta?: CmsLink | null;
  secondaryCta?: CmsLink | null;
  alignment?: "left" | "center" | "right" | null;
};

type CmsBannerSlotSection = {
  __component: "home.banner-slot";
  title?: string | null;
  body?: string | null;
  image?: CmsMedia;
  cta?: CmsLink | null;
  backgroundColor?: string | null;
  alignment?: "left" | "center" | "right" | null;
};

type CmsFeaturedProductsSection = {
  __component: "home.featured-products";
  title?: string | null;
  description?: string | null;
  layout?: "grid" | "carousel" | null;
  products?: Array<{
    product_handle?: string | null;
    product_id?: string | null;
    labelOverride?: string | null;
    imageOverride?: CmsMedia;
    order?: number | null;
  } | null> | null;
};

type CmsContentBlockSection = {
  __component: "home.content-block";
  heading?: string | null;
  body?: Array<CmsBlock> | null;
  image?: CmsMedia;
  cta?: CmsLink | null;
  layout?: "text-left" | "text-right" | "stacked" | null;
};

type CmsSection =
  | CmsHeroSection
  | CmsBannerSlotSection
  | CmsFeaturedProductsSection
  | CmsContentBlockSection;

type CmsHomePage = {
  data?: {
    attributes?: {
      title?: string | null;
      sections?: Array<CmsSection | null> | null;
    } | null;
  } | null;
};

type CmsBanners = {
  data?: Array<CmsBanner | null> | null;
};

const getMediaAttributes = (media?: CmsMedia) => {
  const attributes = media?.data?.attributes;
  if (!attributes?.url) {
    return null;
  }
  return {
    url: resolveCmsUrl(attributes.url),
    alt: attributes.alternativeText ?? "",
  };
};

const isExternalLink = (cta: CmsLink) =>
  Boolean(
    cta.isExternal ||
      cta.openInNewTab ||
      (cta.url?.startsWith("http://") || cta.url?.startsWith("https://"))
  );

const CtaLink = ({
  cta,
  variant = "primary",
}: {
  cta?: CmsLink | null;
  variant?: "primary" | "secondary";
}) => {
  if (!cta?.label || !cta.url) {
    return null;
  }

  const className =
    variant === "primary"
      ? "inline-flex items-center justify-center rounded-full bg-[var(--foreground)] px-6 py-3 text-sm font-semibold text-[var(--background)] transition hover:bg-black/80"
      : "inline-flex items-center justify-center rounded-full border border-black/10 px-6 py-3 text-sm font-semibold text-[var(--foreground)] transition hover:border-black/30";

  if (isExternalLink(cta)) {
    return (
      <a
        href={cta.url}
        className={className}
        target={cta.openInNewTab ? "_blank" : undefined}
        rel={cta.openInNewTab ? "noreferrer" : undefined}
      >
        {cta.label}
      </a>
    );
  }

  return (
    <Link href={cta.url} className={className}>
      {cta.label}
    </Link>
  );
};

const renderBlocks = (blocks?: Array<CmsBlock> | null) => {
  if (!blocks || blocks.length === 0) {
    return null;
  }

  return blocks
    .map((block, index) => {
      const text =
        block?.children
          ?.map((child) => child?.text ?? "")
          .join("")
          .trim() ?? "";
      if (!text) {
        return null;
      }
      return (
        <p key={`block-${index}`} className="text-base text-zinc-600">
          {text}
        </p>
      );
    })
    .filter(Boolean);
};

const alignClass = (alignment?: string | null) => {
  switch (alignment) {
    case "left":
      return "items-start text-left";
    case "right":
      return "items-end text-right";
    default:
      return "items-center text-center";
  }
};

const filterAndSortBanners = (banners: CmsBanner[]) => {
  const now = Date.now();

  return banners
    .filter((banner) => {
      const attributes = banner.attributes;
      if (!attributes) {
        return false;
      }
      if (attributes.placement !== "home") {
        return false;
      }
      if (attributes.isActive === false) {
        return false;
      }
      const startAt = attributes.startAt
        ? new Date(attributes.startAt).getTime()
        : null;
      const endAt = attributes.endAt
        ? new Date(attributes.endAt).getTime()
        : null;
      if (startAt && startAt > now) {
        return false;
      }
      if (endAt && endAt < now) {
        return false;
      }
      return true;
    })
    .sort((a, b) => {
      const priorityA = a.attributes?.priority ?? 0;
      const priorityB = b.attributes?.priority ?? 0;
      if (priorityA !== priorityB) {
        return priorityB - priorityA;
      }
      const updatedA = a.attributes?.updatedAt
        ? new Date(a.attributes.updatedAt).getTime()
        : 0;
      const updatedB = b.attributes?.updatedAt
        ? new Date(b.attributes.updatedAt).getTime()
        : 0;
      return updatedB - updatedA;
    });
};

const BannerRail = ({ banners }: { banners: CmsBanner[] }) => {
  if (banners.length === 0) {
    return null;
  }

  return (
    <section className="border-b border-black/5">
      <div className="content-wrap section-pad">
        <div className="flex items-center justify-between gap-6 pb-6">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">
              Featured banners
            </h2>
            <p className="text-sm text-zinc-600">
              Curated highlights from the CMS.
            </p>
          </div>
        </div>
        <div className="flex gap-6 overflow-x-auto pb-4 snap-x snap-mandatory md:grid md:grid-cols-2 md:overflow-visible">
          {banners.map((banner) => {
            const attributes = banner.attributes;
            if (!attributes) {
              return null;
            }
            const media = getMediaAttributes(attributes.image);
            const mobileMedia = getMediaAttributes(attributes.mobileImage);
            const imageUrl = mobileMedia?.url ?? media?.url;
            return (
              <article
                key={banner.id}
                className="min-w-[16rem] snap-start rounded-3xl border border-black/10 bg-white p-4 shadow-sm md:min-w-0"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-zinc-100">
                  {imageUrl ? (
                    <Image
                      src={imageUrl}
                      alt={attributes.altText ?? attributes.heading ?? "Banner"}
                      fill
                      sizes="(max-width: 768px) 80vw, 40vw"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-sm text-zinc-500">
                      No banner image
                    </div>
                  )}
                </div>
                <div className="mt-4 flex flex-col gap-2">
                  {attributes.heading ? (
                    <h3 className="text-lg font-semibold">
                      {attributes.heading}
                    </h3>
                  ) : null}
                  {attributes.subheading ? (
                    <p className="text-sm text-zinc-600">
                      {attributes.subheading}
                    </p>
                  ) : null}
                  <CtaLink cta={attributes.cta} variant="secondary" />
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};

const HeroSection = ({ section }: { section: CmsHeroSection }) => {
  const media = getMediaAttributes(section.backgroundImage);
  return (
    <section className="relative overflow-hidden border-b border-black/5">
      {media?.url ? (
        <Image
          src={media.url}
          alt={media.alt || "Hero background"}
          fill
          sizes="100vw"
          className="object-cover opacity-20"
          priority
        />
      ) : null}
      <div className="content-wrap section-pad relative">
        <div
          className={`flex max-w-2xl flex-col gap-6 ${alignClass(
            section.alignment
          )}`}
        >
          {section.eyebrow ? (
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">
              {section.eyebrow}
            </span>
          ) : null}
          {section.headline ? (
            <h1 className="text-4xl font-semibold tracking-tight md:text-5xl">
              {section.headline}
            </h1>
          ) : null}
          {section.subheadline ? (
            <p className="text-lg text-zinc-700">{section.subheadline}</p>
          ) : null}
          <div className="flex flex-wrap items-center gap-3">
            <CtaLink cta={section.primaryCta} />
            <CtaLink cta={section.secondaryCta} variant="secondary" />
          </div>
        </div>
      </div>
    </section>
  );
};

const BannerSlotSection = ({ section }: { section: CmsBannerSlotSection }) => {
  const media = getMediaAttributes(section.image);
  const alignment = alignClass(section.alignment);
  return (
    <section
      className="border-b border-black/5"
      style={{ backgroundColor: section.backgroundColor ?? "#f8f4ef" }}
    >
      <div className="content-wrap section-pad">
        <div className="grid gap-8 md:grid-cols-[1.1fr_0.9fr]">
          <div className={`flex flex-col gap-4 ${alignment}`}>
            {section.title ? (
              <h2 className="text-3xl font-semibold tracking-tight">
                {section.title}
              </h2>
            ) : null}
            {section.body ? (
              <p className="text-base text-zinc-700">{section.body}</p>
            ) : null}
            <CtaLink cta={section.cta} />
          </div>
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl bg-white/70 shadow-sm">
            {media?.url ? (
              <Image
                src={media.url}
                alt={media.alt || section.title || "Banner"}
                fill
                sizes="(max-width: 768px) 90vw, 40vw"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-zinc-500">
                No banner image
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

const FeaturedProductsSection = ({
  section,
}: {
  section: CmsFeaturedProductsSection;
}) => {
  const products =
    section.products
      ?.filter(Boolean)
      .sort((a, b) => (a?.order ?? 0) - (b?.order ?? 0)) ?? [];

  const isCarousel = section.layout === "carousel";

  return (
    <section className="border-b border-black/5">
      <div className="content-wrap section-pad">
        <div className="flex flex-col gap-3 pb-6">
          {section.title ? (
            <h2 className="text-2xl font-semibold tracking-tight">
              {section.title}
            </h2>
          ) : null}
          {section.description ? (
            <p className="text-base text-zinc-600">{section.description}</p>
          ) : null}
        </div>
        <div
          className={
            isCarousel
              ? "flex gap-4 overflow-x-auto pb-2"
              : "grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
          }
        >
          {products.map((product, index) => {
            const media = getMediaAttributes(product?.imageOverride);
            const label =
              product?.labelOverride ??
              product?.product_handle ??
              "Featured product";
            return (
              <article
                key={`${product?.product_handle ?? "product"}-${index}`}
                className="rounded-2xl border border-black/10 bg-white p-4 shadow-sm"
              >
                <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-zinc-100">
                  {media?.url ? (
                    <Image
                      src={media.url}
                      alt={media.alt || label}
                      fill
                      sizes="(max-width: 768px) 70vw, 20vw"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs uppercase tracking-[0.2em] text-zinc-400">
                      {label}
                    </div>
                  )}
                </div>
                <div className="mt-3">
                  <p className="text-sm font-semibold text-zinc-900">{label}</p>
                  {product?.product_handle ? (
                    <p className="text-xs text-zinc-500">
                      {product.product_handle}
                    </p>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};

const ContentBlockSection = ({
  section,
}: {
  section: CmsContentBlockSection;
}) => {
  const media = getMediaAttributes(section.image);
  const isStacked = section.layout === "stacked";
  const isReversed = section.layout === "text-right";
  const layoutClass = isStacked
    ? "flex-col"
    : `flex-col md:flex-row ${isReversed ? "md:flex-row-reverse" : ""}`;
  return (
    <section className="border-b border-black/5">
      <div className="content-wrap section-pad">
        <div className={`flex gap-8 ${layoutClass}`}>
          <div className="flex flex-1 flex-col gap-4">
            {section.heading ? (
              <h2 className="text-2xl font-semibold tracking-tight">
                {section.heading}
              </h2>
            ) : null}
            <div className="flex flex-col gap-3">
              {renderBlocks(section.body)}
            </div>
            <CtaLink cta={section.cta} variant="secondary" />
          </div>
          <div className="relative aspect-[4/3] w-full flex-1 overflow-hidden rounded-3xl bg-zinc-100">
            {media?.url ? (
              <Image
                src={media.url}
                alt={media.alt || section.heading || "Content block"}
                fill
                sizes="(max-width: 768px) 90vw, 40vw"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-zinc-500">
                No content image
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

const renderSection = (section: CmsSection, index: number) => {
  switch (section.__component) {
    case "home.hero":
      return <HeroSection key={`hero-${index}`} section={section} />;
    case "home.banner-slot":
      return <BannerSlotSection key={`banner-${index}`} section={section} />;
    case "home.featured-products":
      return (
        <FeaturedProductsSection key={`featured-${index}`} section={section} />
      );
    case "home.content-block":
      return <ContentBlockSection key={`content-${index}`} section={section} />;
    default:
      return null;
  }
};

export default async function Home() {
  const [homePage, banners] = await Promise.all([
    getHomePage<CmsHomePage>(),
    getBanners<CmsBanners>(),
  ]);

  const sections =
    homePage?.data?.attributes?.sections?.filter(
      (section): section is CmsSection =>
        Boolean(section && section.__component)
    ) ?? [];
  const bannerItems = filterAndSortBanners(
    (banners?.data?.filter(Boolean) as CmsBanner[]) ?? []
  );

  return (
    <div className="flex flex-col">
      <BannerRail banners={bannerItems} />
      {sections.length > 0 ? (
        sections.map((section, index) => renderSection(section, index))
      ) : (
        <section className="border-b border-black/5">
          <div className="content-wrap section-pad">
            <div className="rounded-3xl border border-dashed border-black/10 bg-white p-10 text-center">
              <h2 className="text-2xl font-semibold">No CMS content yet</h2>
              <p className="mt-2 text-sm text-zinc-600">
                Publish the Home Page entry in Strapi to populate this view.
              </p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
