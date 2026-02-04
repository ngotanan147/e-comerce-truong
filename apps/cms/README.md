# 🚀 Getting started with Strapi

Strapi comes with a full featured [Command Line Interface](https://docs.strapi.io/dev-docs/cli) (CLI) which lets you scaffold and manage your project in seconds.

### `develop`

Start your Strapi application with autoReload enabled. [Learn more](https://docs.strapi.io/dev-docs/cli#strapi-develop)

```
npm run develop
# or
yarn develop
```

### `start`

Start your Strapi application with autoReload disabled. [Learn more](https://docs.strapi.io/dev-docs/cli#strapi-start)

```
npm run start
# or
yarn start
```

### `build`

Build your admin panel. [Learn more](https://docs.strapi.io/dev-docs/cli#strapi-build)

```
npm run build
# or
yarn build
```

## Upload provider (dev vs production)

Local dev uses Strapi's default local upload provider, storing files under `public/uploads`.

Production can be configured to use S3 or an S3-compatible provider via env vars in `config/env/production/plugins.ts`.
Set `S3_BUCKET`, `S3_REGION`, `S3_ACCESS_KEY_ID`, and `S3_SECRET_ACCESS_KEY` (or `AWS_ACCESS_KEY_ID`/`AWS_SECRET_ACCESS_KEY`).
For S3-compatible providers, also set `S3_ENDPOINT`.
If you serve assets from a CDN, set `S3_BASE_URL` to the public CDN origin and add that origin to `CSP_MEDIA_HOSTS`.

The production CSP allowlist is in `config/env/production/middlewares.ts` and uses `CSP_MEDIA_HOSTS` to permit external
media previews in the Admin.

## Seeding MVP content

To seed the CMS with the MVP dataset (site settings, home page, banners, and static pages), set `SEED_MVP=true` and start
Strapi. Seeding is idempotent and will not create duplicates. By default it will skip updating existing entries; set
`SEED_MVP_ALLOW_UPDATE=true` to update existing seeded records.

Optional: Provide `SEED_FEATURED_PRODUCT_HANDLES` as a comma-separated list to control the featured product handles.

Example (dev):

```
SEED_MVP=true pnpm develop
```

Example (production):

```
SEED_MVP=true NODE_ENV=production pnpm build && pnpm start
```

## ⚙️ Deployment

Strapi gives you many possible deployment options for your project including [Strapi Cloud](https://cloud.strapi.io). Browse the [deployment section of the documentation](https://docs.strapi.io/dev-docs/deployment) to find the best solution for your use case.

```
yarn strapi deploy
```

## 📚 Learn more

- [Resource center](https://strapi.io/resource-center) - Strapi resource center.
- [Strapi documentation](https://docs.strapi.io) - Official Strapi documentation.
- [Strapi tutorials](https://strapi.io/tutorials) - List of tutorials made by the core team and the community.
- [Strapi blog](https://strapi.io/blog) - Official Strapi blog containing articles made by the Strapi team and the community.
- [Changelog](https://strapi.io/changelog) - Find out about the Strapi product updates, new features and general improvements.

Feel free to check out the [Strapi GitHub repository](https://github.com/strapi/strapi). Your feedback and contributions are welcome!

## ✨ Community

- [Discord](https://discord.strapi.io) - Come chat with the Strapi community including the core team.
- [Forum](https://forum.strapi.io/) - Place to discuss, ask questions and find answers, show your Strapi project and get feedback or just talk with other Community members.
- [Awesome Strapi](https://github.com/strapi/awesome-strapi) - A curated list of awesome things related to Strapi.

---

<sub>🤫 Psst! [Strapi is hiring](https://strapi.io/careers).</sub>
