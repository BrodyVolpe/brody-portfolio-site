# Astro Portfolio Starter

A small portfolio boilerplate demonstrating:

- **Astro** pages and a reusable layout
- **Tailwind CSS 4** utility styling through the Vite plugin
- **Motion** entrance, hover, pointer-follow and scroll animations
- **Astro ClientRouter** with a shared-element page transition
- **Lucide Astro** icons

The homepage is the main single-page portfolio. The `/project` route is intentionally tiny and exists so the shared-element page transition can be demonstrated.

## Run it

1. Install the current Node.js LTS release.
2. Open a terminal in this folder.
3. Install dependencies:

```bash
npm install
```

4. Start the development server:

```bash
npm run dev
```

5. Open the local address Astro prints in the terminal, normally `http://localhost:4321`.

## Important files

```text
src/pages/index.astro       Main portfolio page
src/pages/project.astro     Small detail page for view-transition demo
src/layouts/BaseLayout.astro
src/scripts/site.ts         Motion animation setup
src/styles/global.css       Tailwind import and custom global CSS
astro.config.mjs            Tailwind Vite plugin configuration
```

## Where each library appears

- **Astro:** `.astro` page files, component imports, layout, and routing.
- **Tailwind:** utility classes throughout both page templates.
- **Motion:** `src/scripts/site.ts` animates hero text, reveal sections, scroll progress, project cards, and the interactive orb.
- **Astro view transitions:** `<ClientRouter />` in the layout and matching `transition:name` directives on the home/project pages.
- **Lucide:** icon components imported from `lucide-astro`.

## Build for deployment

```bash
npm run build
npm run preview
```

The production site will be generated in `dist/`.
