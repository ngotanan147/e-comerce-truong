import type { Schema, Struct } from '@strapi/strapi';

export interface CommerceProductRef extends Struct.ComponentSchema {
  collectionName: 'components_commerce_product_refs';
  info: {
    description: 'Reference to commerce products by handle or id';
    displayName: 'Product Reference';
  };
  attributes: {
    imageOverride: Schema.Attribute.Media<'images'>;
    labelOverride: Schema.Attribute.String;
    order: Schema.Attribute.Integer & Schema.Attribute.DefaultTo<0>;
    product_handle: Schema.Attribute.String & Schema.Attribute.Required;
    product_id: Schema.Attribute.String;
  };
}

export interface CommonLink extends Struct.ComponentSchema {
  collectionName: 'components_common_links';
  info: {
    description: 'Call-to-action link';
    displayName: 'Link';
  };
  attributes: {
    isExternal: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<false>;
    label: Schema.Attribute.String & Schema.Attribute.Required;
    openInNewTab: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<false>;
    url: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface CommonNavLink extends Struct.ComponentSchema {
  collectionName: 'components_common_nav_links';
  info: {
    description: 'Navigation link item';
    displayName: 'Nav Link';
  };
  attributes: {
    isButton: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<false>;
    isExternal: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<false>;
    label: Schema.Attribute.String & Schema.Attribute.Required;
    openInNewTab: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<false>;
    order: Schema.Attribute.Integer & Schema.Attribute.DefaultTo<0>;
    url: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface CommonSeo extends Struct.ComponentSchema {
  collectionName: 'components_common_seos';
  info: {
    description: 'Search engine metadata';
    displayName: 'SEO';
  };
  attributes: {
    canonicalURL: Schema.Attribute.String;
    metaDescription: Schema.Attribute.Text;
    metaRobots: Schema.Attribute.Enumeration<
      [
        'index, follow',
        'noindex, follow',
        'index, nofollow',
        'noindex, nofollow',
      ]
    >;
    metaTitle: Schema.Attribute.String;
    shareImage: Schema.Attribute.Media<'images'>;
    structuredData: Schema.Attribute.JSON;
  };
}

export interface CommonSocialLink extends Struct.ComponentSchema {
  collectionName: 'components_common_social_links';
  info: {
    description: 'Social profile link';
    displayName: 'Social Link';
  };
  attributes: {
    label: Schema.Attribute.String;
    platform: Schema.Attribute.Enumeration<
      [
        'facebook',
        'instagram',
        'x',
        'tiktok',
        'youtube',
        'pinterest',
        'linkedin',
        'github',
        'email',
        'website',
      ]
    >;
    url: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface HomeBannerSlot extends Struct.ComponentSchema {
  collectionName: 'components_home_banner_slots';
  info: {
    description: 'Inline banner section';
    displayName: 'Banner Slot';
  };
  attributes: {
    alignment: Schema.Attribute.Enumeration<['left', 'center', 'right']> &
      Schema.Attribute.DefaultTo<'center'>;
    backgroundColor: Schema.Attribute.String;
    body: Schema.Attribute.Text;
    cta: Schema.Attribute.Component<'common.link', false>;
    image: Schema.Attribute.Media<'images'>;
    title: Schema.Attribute.String;
  };
}

export interface HomeContentBlock extends Struct.ComponentSchema {
  collectionName: 'components_home_content_blocks';
  info: {
    description: 'Text content section';
    displayName: 'Content Block';
  };
  attributes: {
    body: Schema.Attribute.Blocks;
    cta: Schema.Attribute.Component<'common.link', false>;
    heading: Schema.Attribute.String;
    image: Schema.Attribute.Media<'images'>;
    layout: Schema.Attribute.Enumeration<
      ['text-left', 'text-right', 'stacked']
    > &
      Schema.Attribute.DefaultTo<'text-left'>;
  };
}

export interface HomeFeaturedProducts extends Struct.ComponentSchema {
  collectionName: 'components_home_featured_products';
  info: {
    description: 'Curated commerce product references';
    displayName: 'Featured Products';
  };
  attributes: {
    description: Schema.Attribute.Text;
    layout: Schema.Attribute.Enumeration<['grid', 'carousel']> &
      Schema.Attribute.DefaultTo<'grid'>;
    products: Schema.Attribute.Component<'commerce.product-ref', true> &
      Schema.Attribute.Required;
    title: Schema.Attribute.String;
  };
}

export interface HomeHero extends Struct.ComponentSchema {
  collectionName: 'components_home_heroes';
  info: {
    description: 'Hero section';
    displayName: 'Hero';
  };
  attributes: {
    alignment: Schema.Attribute.Enumeration<['left', 'center', 'right']> &
      Schema.Attribute.DefaultTo<'center'>;
    backgroundImage: Schema.Attribute.Media<'images'>;
    eyebrow: Schema.Attribute.String;
    headline: Schema.Attribute.String & Schema.Attribute.Required;
    primaryCta: Schema.Attribute.Component<'common.link', false>;
    secondaryCta: Schema.Attribute.Component<'common.link', false>;
    subheadline: Schema.Attribute.Text;
  };
}

declare module '@strapi/strapi' {
  export module Public {
    export interface ComponentSchemas {
      'commerce.product-ref': CommerceProductRef;
      'common.link': CommonLink;
      'common.nav-link': CommonNavLink;
      'common.seo': CommonSeo;
      'common.social-link': CommonSocialLink;
      'home.banner-slot': HomeBannerSlot;
      'home.content-block': HomeContentBlock;
      'home.featured-products': HomeFeaturedProducts;
      'home.hero': HomeHero;
    }
  }
}
