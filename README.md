# New Nature Spa website concept

A self-contained website concept tailored for New Nature Spa at Blk 415 Pandan Gardens, Singapore. It includes a responsive service catalogue, therapist selection, FAQs, policies, gift enquiries, and a complete appointment-request flow with direct phone confirmation.

Public business details are centralised in `lib/site-data.ts`. Original concept imagery and the public storefront image used in the design live in `public/images`.

## Requirements

- Node.js 22.13 or newer
- npm

## Setup

```bash
npm install
```

## Development

```bash
npm run dev
```

Open the local URL printed in the terminal. Changes reload automatically.

## Production build

```bash
npm run build
```

The deployable output is written to `dist/` using the included vinext and Cloudflare configuration.

## Deployment

The project includes `netlify.toml` for Netlify. Import the GitHub repository in Netlify and use:

- Build command: `npm run build:netlify`
- Publish directory: `.next`
- Node version: `22.13.0`

The folder has its own package manifest, lockfile, hosting configuration, application source, and assets, so it can be moved into a separate repository without depending on the parent RevenueLoop project.

## Content notes

The address, phone number, opening hours, core services, and displayed prices come from the New Nature Spa storefront supplied for this project. Policies, gift availability, and marketing copy should be confirmed with the business before an official launch.

Update `lib/site-data.ts` to edit studio details, hours, treatments, prices, therapist information, service promises, FAQs, and appointment times. The booking flow stores the latest request in the visitor's browser and provides a direct call action; it does not confirm availability, charge a card, or send an email.

## Useful commands

```bash
npm run dev
npm run build
npm run build:netlify
npm run lint
npm test
```
