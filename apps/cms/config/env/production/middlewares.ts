const parseCspHosts = (value?: string) =>
  value
    ? value
        .split(',')
        .map((host) => host.trim())
        .filter(Boolean)
    : [];

export default ({ env }) => {
  const cspMediaHosts = parseCspHosts(env('CSP_MEDIA_HOSTS'));

  return [
    'strapi::logger',
    'strapi::errors',
    {
      name: 'strapi::security',
      config: {
        contentSecurityPolicy: {
          useDefaults: true,
          directives: {
            'img-src': ["'self'", 'data:', 'blob:', ...cspMediaHosts],
            'media-src': ["'self'", 'data:', 'blob:', ...cspMediaHosts],
          },
        },
      },
    },
    'strapi::cors',
    'strapi::poweredBy',
    'strapi::query',
    'strapi::body',
    'strapi::session',
    'strapi::favicon',
    'strapi::public',
  ];
};
