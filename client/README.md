# Front end scaffold

This is a project template which could be used to the creation of new projects. Some of the features included are:

- Based on [Next.js](https://nextjs.org/)
- [Tailwind](https://tailwindcss.com/) as CSS Framework
- Reusable components such as forms, modals, icons, and other most use components
- Authentication based on [Next-Auth](https://next-auth.js.org/) already implemented
- [Redux](https://redux.js.org/) and [Redux-Toolkit](https://redux-toolkit.js.org/)
- [Typescript](https://www.typescriptlang.org/) already configured
- [Vitest](https://vitest.dev/) for unit testing
- git workflow and hooks
- editorconfig and code style based on [Airbnb](https://github.com/airbnb/javascript)

## Getting Started

Check our [documentation](https://front-end-scaffold-docs.vercel.app/?path=/story/intro--page).

### Quick start

The client uses [pnpm](https://pnpm.io) 12; the exact version is pinned in `packageManager` in `package.json`. Install
the dependencies and run the development server:

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `pages/index.tsx`. The page auto-updates as you edit the file.

[API routes](https://nextjs.org/docs/api-routes/introduction) can be accessed
on [http://localhost:3000/api/hello](http://localhost:3000/api/hello). This endpoint can be edited in
`pages/api/hello.js`.

The `pages/api` directory is mapped to `/api/*`. Files in this directory are treated
as [API routes](https://nextjs.org/docs/api-routes/introduction) instead of React pages.

### pnpm settings

pnpm settings live in [`pnpm-workspace.yaml`](pnpm-workspace.yaml), not in `.npmrc` or the `pnpm` field of
`package.json`:

- `overrides` forces patched versions of vulnerable transitive dependencies.
- `allowBuilds` lists the dependencies allowed to run install scripts. When a new dependency needs one, `pnpm install`
  fails until it is added there with `true` (allow) or `false` (skip).
- pnpm does not install versions published less than a day ago, and rejects lockfiles that contain them. If an install
  fails with `ERR_PNPM_MINIMUM_RELEASE_AGE_VIOLATION` right after a bump, wait until the version is a day old.

### Icons

Import an SVG with the `?react` query to get a React component, and render it with the `Icon` component:

```tsx
import Icon from 'components/icon';

import CHEVRON_DOWN_SVG from 'svgs/ui/chevron-down.svg?react';

<Icon icon={CHEVRON_DOWN_SVG} className="h-3 w-3" />;
```

`Icon` sizes the icon with `className` and colours it with the text colour (`fill-current`). The SVG is inlined as
written, so ids inside it must be unique across icons. Plain SVG imports, without the query, stay image URLs.
[`loaders/svg-component.js`](loaders/svg-component.js) does the conversion in Next.js; `vite-plugin-svgr` does the same
in the unit tests.

## Learn More

To learn more about this project, take a look at the following resources:

- [Blogin internal post](https://vizzuality.blogin.co/posts/a-scaffold-to-rule-all-of-them-135768) - communication to
  Vizzuality
- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.
- [Standardization guidelines](https://vizzuality.github.io/frontismos/docs/guidelines/standardization/) - a set of
  agreements and conventions.

## Deploy on Vercel

First, we recommend to read the guideline
about [how to use Vercel](https://vizzuality.github.io/frontismos/docs/guidelines/vercel/).

The easiest way to deploy your Next.js app is to use
the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme)
from the creators of Next.js.

Check out the [Next.js deployment documentation](https://nextjs.org/docs/deployment) for more details.

## Deploying on AWS servers (staging + production)

See [the root README.md file](../README.md#deploying-on-aws-servers-staging--production)

## Contribution rules

Please, **create a PR** for any improvement or feature you want to add. Try to not commit directly anything on the
`main` branch.

## Vulnerability mitigation

[Dependabot's vulnerability security alerts](https://docs.github.com/en/code-security/dependabot/dependabot-alerts/about-dependabot-alerts)
are configured in this repository and are displayed to the administrators.

When vulnerabilities are detected, a warning message is displayed at the top of the repository. The list of alerts can
be found in the Dependabot alerts page.

The CI audit runs `pnpm audit --audit-level=moderate` and blocks the client deploy while any dependency, development
ones included, has a moderate or higher advisory. Here's a step by step guide on how to address them:

1. Go to the Dependabot alerts page and locate the front-end vulnerability to address
2. Check whether it reaches production code with `pnpm audit --prod`. A development-only vulnerability is lower risk,
   but it still blocks the deploy, so fix it with the same steps.
3. On the vulnerability page, click the “Create Dependabot security update” button
	- This will create a Pull Request with a fix for the vulnerability. If GitHub can generate this PR, then you can
	  merge and the security alert will disappear.
	- If the vulnerability can't be patched automatically, follow the steps below.
4. If the action fails and the vulnerable package is a transitive dependency, add an entry to `overrides` in
   `pnpm-workspace.yaml` that forces the patched version (for example `"ws@>=8.0.0 <8.23.0": "^8.23.0"`) and run
   `pnpm install`
	- If the patched version is a new major, check that the packages depending on it still work. If they don't, continue
	  with the steps below.
5. If the action fails, then you will have to manually update the dependencies until the vulnerability is solved
6. If no fix exists yet, add the advisory's GHSA id to `auditConfig.ignoreGhsas` in `pnpm-workspace.yaml`, with a
   comment explaining why it is safe to ignore, and remove it once a fix ships

## Security headers

Production builds send security headers from `headers()` in [`next.config.js`](next.config.js), including an enforced
Content Security Policy: browsers block any script, style, font, image or request the policy does not allow, and log
the violation in the console. When adding a script, font, image or API call from a new origin, add that origin to the
matching directive. `next dev` sends no headers, so check new origins with `pnpm build && pnpm start`.

The inline Plausible bootstrap script is allowed by its hash (`plausibleInitHash`). If an update of `next-plausible`
changes that script, the console shows the new hash to use.

## Env variables

| Variable name              | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |                        Default value |
|----------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|-------------------------------------:|
| NEXTAUTH_SECRET            | Key used to encrypt the NextAuth.js JWT, and to hash email verification tokens. Do not forget to add a secret. NextAuth can handle without it in development mode, but it won't in production! [https://next-auth.js.org/configuration/options#secret](https://next-auth.js.org/configuration/options#secret)                                                                                                                                                                      |                                      |
| NEXTAUTH_URL               | Needed by the next-auth library for [handling auth requests and callbacks](https://next-auth.js.org/configuration/options#nextauth_url). Set the environment variable to the canonical URL of your site. Not needed in Vercel deploys.                                                                                                                                                                                                                                             |                                      |
| SECRET_TOKEN               | Shared secret for the `/api/revalidate/*` routes. Must match the backend's `FRONTEND_API_SECRET`. If it is unset, only members' revalidations of their own funder or project page work.                                                                                                                                                                                                                                                                                            |                                      |
| NEXT_PUBLIC_API_URL        | URL of the API, ending in `/api/v1`. Its origin is allowed in the Content Security Policy, and `next/image` only optimizes remote images from `<backend root>/rails/active_storage/` on that origin.                                                                                                                                                                                                                                                                               | https://jsonplaceholder.typicode.com |
| NEXT_PUBLIC_GA_TRACKING_ID | Google Analytics tracking ID. If you're working with an Google Analytics 4 property, you have a Measurement ID instead of a Tracking ID.                                                                                                                                                                                                                                                                                                                                           |                                      |
| NEXT_PUBLIC_BASE_PATH      | As this project should live in a subpath of a domain, we need to specify a basePath inside the next.config.js. You may think this variable must be without the NEXT_PUBLIC but it also affects the images urls. That's why we need it at build and run time. We MUST leave it as an empty string for Vercel and local environments = "" [https://nextjs.org/docs/pages/api-reference/next-config-js/basePath](https://nextjs.org/docs/pages/api-reference/next-config-js/basePath) |                                      |
