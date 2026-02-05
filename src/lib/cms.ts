const DEFAULT_CMS_ORIGIN = "http://localhost:1337";

const normalizeBaseUrl = (value: string) => value.replace(/\/$/, "");

const cmsOrigin = normalizeBaseUrl(
  process.env.CMS_BASE_URL ??
    process.env.NEXT_PUBLIC_CMS_URL ??
    DEFAULT_CMS_ORIGIN
);

const cmsApiBase = cmsOrigin.endsWith("/api")
  ? cmsOrigin
  : `${cmsOrigin}/api`;
const cmsApiBaseUrl = cmsApiBase.endsWith("/") ? cmsApiBase : `${cmsApiBase}/`;

const cmsApiToken = process.env.CMS_API_TOKEN;

const buildCmsUrl = (path: string, params?: Record<string, string>) => {
  const cleanPath = path.startsWith("/") ? path.slice(1) : path;
  const url = new URL(cleanPath, cmsApiBaseUrl);
  if (params) {
    url.search = new URLSearchParams(params).toString();
  }
  return url.toString();
};

export const resolveCmsUrl = (path?: string | null) => {
  if (!path) {
    return null;
  }
  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }
  return new URL(path, cmsOrigin).toString();
};

const fetchCms = async <T>(
  path: string,
  params?: Record<string, string>
): Promise<T | null> => {
  const url = buildCmsUrl(path, params);
  const headers: HeadersInit = { "Content-Type": "application/json" };

  if (cmsApiToken) {
    headers.Authorization = `Bearer ${cmsApiToken}`;
  }

  try {
    const response = await fetch(url, { cache: "no-store", headers });
    if (!response.ok) {
      console.warn(
        `[cms] Request failed (${url}): ${response.status} ${response.statusText}`
      );
      return null;
    }

    return (await response.json()) as T;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.warn(`[cms] Request error (${url}): ${message}`);
    return null;
  }
};

export const getHomePage = async <T>() => {
  const params = {
    "populate[seo][populate]": "shareImage",
    "populate[sections][on][home.hero][populate]":
      "backgroundImage,primaryCta,secondaryCta",
    "populate[sections][on][home.banner-slot][populate]": "image,cta",
    "populate[sections][on][home.featured-products][populate][products][populate]":
      "imageOverride",
    "populate[sections][on][home.content-block][populate]": "image,cta",
  };

  return fetchCms<T>("/home-page", params);
};

export const getBanners = async <T>() => {
  const params = {
    "populate[image]": "*",
    "populate[mobileImage]": "*",
    "populate[cta]": "*",
  };

  return fetchCms<T>("/banners", params);
};
