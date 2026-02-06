export type CmsLink = {
  label?: string | null;
  url?: string | null;
  isExternal?: boolean | null;
  openInNewTab?: boolean | null;
};

export type CmsMedia = {
  data?: {
    attributes?: {
      url?: string | null;
      alternativeText?: string | null;
      width?: number | null;
      height?: number | null;
    } | null;
  } | null;
} | null;

export type CmsBlock = {
  type?: string | null;
  children?: Array<{ text?: string | null } | null> | null;
} | null;

export type CmsBanner = {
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

export type CmsHeroSection = {
  __component: "home.hero";
  eyebrow?: string | null;
  headline?: string | null;
  subheadline?: string | null;
  backgroundImage?: CmsMedia;
  primaryCta?: CmsLink | null;
  secondaryCta?: CmsLink | null;
  alignment?: "left" | "center" | "right" | null;
};

export type CmsBannerSlotSection = {
  __component: "home.banner-slot";
  title?: string | null;
  body?: string | null;
  image?: CmsMedia;
  cta?: CmsLink | null;
  backgroundColor?: string | null;
  alignment?: "left" | "center" | "right" | null;
};

export type CmsFeaturedProductsSection = {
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

export type CmsContentBlockSection = {
  __component: "home.content-block";
  heading?: string | null;
  body?: Array<CmsBlock> | null;
  image?: CmsMedia;
  cta?: CmsLink | null;
  layout?: "text-left" | "text-right" | "stacked" | null;
};

export type CmsSection =
  | CmsHeroSection
  | CmsBannerSlotSection
  | CmsFeaturedProductsSection
  | CmsContentBlockSection;

export type CmsHomePage = {
  data?: {
    attributes?: {
      title?: string | null;
      sections?: Array<CmsSection | null> | null;
    } | null;
  } | null;
};

export type CmsBanners = {
  data?: Array<CmsBanner | null> | null;
};

// Mock Data

export const mockBanners: CmsBanners = {
  data: [
    {
      id: 1,
      attributes: {
        name: "Spring Sale",
        placement: "home",
        heading: "Spring Essentials",
        subheading: "Refresh your wardrobe for the season.",
        cta: { label: "Shop Now", url: "/#collections", isExternal: false },
        isActive: true,
        priority: 10,
        image: {
          data: {
            attributes: {
              url: "https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?q=80&w=2670&auto=format&fit=crop",
              alternativeText: "Spring Collection",
            },
          },
        },
      },
    },
    {
      id: 2,
      attributes: {
        name: "New Arrivals",
        placement: "home",
        heading: "Just Landed",
        subheading: "Check out the latest additions.",
        cta: { label: "View All", url: "/#collections", isExternal: false },
        isActive: true,
        priority: 5,
        image: {
          data: {
            attributes: {
              url: "https://images.unsplash.com/photo-1445205170230-053b83016050?q=80&w=2671&auto=format&fit=crop",
              alternativeText: "New Arrivals",
            },
          },
        },
      },
    },
  ],
};

export const mockHomePage: CmsHomePage = {
  data: {
    attributes: {
      title: "Home",
      sections: [
        {
          __component: "home.hero",
          eyebrow: "New Collection",
          headline: "Quiet Confidence",
          subheadline:
            "Discover our latest collection of essentials, designed for everyday living.",
          alignment: "center",
          primaryCta: {
            label: "Shop Collection",
            url: "/#collections",
            isExternal: false,
          },
          secondaryCta: {
            label: "Read Story",
            url: "/#about",
            isExternal: false,
          },
          backgroundImage: {
            data: {
              attributes: {
                url: "https://images.unsplash.com/photo-1469334031218-e382a71b716b?q=80&w=2670&auto=format&fit=crop",
                alternativeText: "Hero Background",
              },
            },
          },
        },
        {
          __component: "home.featured-products",
          title: "Curated for you",
          description: "Our team's top picks for this week.",
          layout: "carousel",
          products: [
            {
              labelOverride: "Classic T-Shirt",
              product_handle: "t-shirt",
              imageOverride: {
                data: {
                  attributes: {
                    url: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=2000&auto=format&fit=crop",
                    alternativeText: "T-Shirt",
                  },
                },
              },
            },
            {
              labelOverride: "Denim Jacket",
              product_handle: "denim-jacket",
              imageOverride: {
                data: {
                  attributes: {
                    url: "https://images.unsplash.com/photo-1576995853123-5a297da40303?q=80&w=3000&auto=format&fit=crop",
                    alternativeText: "Denim Jacket",
                  },
                },
              },
            },
            {
              labelOverride: "Canvas Sneakers",
              product_handle: "sneakers",
              imageOverride: {
                data: {
                  attributes: {
                    url: "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?q=80&w=2598&auto=format&fit=crop",
                    alternativeText: "Sneakers",
                  },
                },
              },
            },
          ],
        },
        {
          __component: "home.banner-slot",
          title: "Sustainable by Design",
          body: "We are committed to reducing our environmental impact through sustainable sourcing and ethical manufacturing.",
          alignment: "left",
          backgroundColor: "#f4f4f5",
          cta: {
            label: "Learn More",
            url: "/#about",
            isExternal: false,
          },
          image: {
            data: {
              attributes: {
                url: "https://images.unsplash.com/photo-1532453288672-3a27e9be9efd?q=80&w=2448&auto=format&fit=crop",
                alternativeText: "Sustainability",
              },
            },
          },
        },
      ],
    },
  },
};
