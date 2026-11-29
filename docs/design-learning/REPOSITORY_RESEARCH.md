# Repository research

Reviewed 28 November 2026. Each entry names a reviewed revision, implementation file and transferable pattern. Public READMEs and source were treated as reference text. Official documentation and demos are linked separately, because a live demo can advance beyond a pinned revision. Project-level licensing and exceptions are tracked in [license attribution](LICENSE_ATTRIBUTION.md).

## shadcn-ui/ui

**Set** — Requested source\
**Revision** — [`0e5b2e621a9ee4cf6a604bbe6c5c0d5b70561eb4`](https://github.com/shadcn-ui/ui/commit/0e5b2e621a9ee4cf6a604bbe6c5c0d5b70561eb4)\
**Inspected** — [README](https://github.com/shadcn-ui/ui/blob/0e5b2e621a9ee4cf6a604bbe6c5c0d5b70561eb4/README.md), [ui/sidebar.tsx](https://github.com/shadcn-ui/ui/blob/0e5b2e621a9ee4cf6a604bbe6c5c0d5b70561eb4/apps/v4/registry/new-york-v4/ui/sidebar.tsx), [ui/dialog.tsx](https://github.com/shadcn-ui/ui/blob/0e5b2e621a9ee4cf6a604bbe6c5c0d5b70561eb4/apps/v4/registry/new-york-v4/ui/dialog.tsx), [dashboard-01/page.tsx](https://github.com/shadcn-ui/ui/blob/0e5b2e621a9ee4cf6a604bbe6c5c0d5b70561eb4/apps/v4/registry/bases/aria/blocks/dashboard-01/page.tsx), [official documentation or demo](https://ui.shadcn.com/docs/components/sidebar).

Owned registry source layers components over primitives. Sidebar uses CSS width tokens, a desktop breakpoint and mobile sheet. Dialog composes labeled title, close control and responsive footer. The dashboard block sets shell and content spacing centrally. Reuse tokenized sidebar geometry and responsive slot composition. Review ARIA branch choice, focus and collapsed labels in the host app.

## magicuidesign/magicui

**Set** — Requested source\
**Revision** — [`1278d872938a718a27fd026da314f3c0f48d85e6`](https://github.com/magicuidesign/magicui/commit/1278d872938a718a27fd026da314f3c0f48d85e6)\
**Inspected** — [README](https://github.com/magicuidesign/magicui/blob/1278d872938a718a27fd026da314f3c0f48d85e6/README.md), [magicui/animated-list.tsx](https://github.com/magicuidesign/magicui/blob/1278d872938a718a27fd026da314f3c0f48d85e6/apps/www/registry/magicui/animated-list.tsx), [magicui/marquee.tsx](https://github.com/magicuidesign/magicui/blob/1278d872938a718a27fd026da314f3c0f48d85e6/apps/www/registry/magicui/marquee.tsx), [magicui/blur-fade.tsx](https://github.com/magicuidesign/magicui/blob/1278d872938a718a27fd026da314f3c0f48d85e6/apps/www/registry/magicui/blur-fade.tsx), [official documentation or demo](https://magicui.design/docs/components/animated-list).

The client list uses spring layout transitions. Blur-fade specifies duration and a filter transition. Marquee moves a horizontally clipped strip with duration and gap variables. Use movement as feedback for real updates. Verify component-specific reduced-motion behavior, keyboard visibility and painting cost before adopting an effect. Theme and typography belong to the host.

## tremorlabs/tremor

**Set** — Requested source\
**Revision** — [`ca4d588f47820ff3d514d37fa4ee08a4222dec11`](https://github.com/tremorlabs/tremor/commit/ca4d588f47820ff3d514d37fa4ee08a4222dec11)\
**Inspected** — [README](https://github.com/tremorlabs/tremor/blob/ca4d588f47820ff3d514d37fa4ee08a4222dec11/README.md), [Card/Card.tsx](https://github.com/tremorlabs/tremor/blob/ca4d588f47820ff3d514d37fa4ee08a4222dec11/src/components/Card/Card.tsx), [AreaChart/AreaChart.tsx](https://github.com/tremorlabs/tremor/blob/ca4d588f47820ff3d514d37fa4ee08a4222dec11/src/components/AreaChart/AreaChart.tsx), [official documentation or demo](https://www.tremor.so/docs/visualizations/area-chart).

The area chart uses a client Recharts layer with custom tooltip, compact legend, tabular numbers and light/dark classes. The card defines a subdued surface and border. Pair charts with labels and an accessible data equivalent. Check legend keyboard behavior, narrow legends, contrast and the installed chart version. The .so site also promotes other offerings, so confirm package and license scope.

## vercel/nextjs-postgres-auth-starter

**Set** — Requested source\
**Revision** — [`fde8ecf1da9337223081f70cf88b420060039d6e`](https://github.com/vercel/nextjs-postgres-auth-starter/commit/fde8ecf1da9337223081f70cf88b420060039d6e)\
**Inspected** — [README](https://github.com/vercel/nextjs-postgres-auth-starter/blob/fde8ecf1da9337223081f70cf88b420060039d6e/README.md), [app/layout.tsx](https://github.com/vercel/nextjs-postgres-auth-starter/blob/fde8ecf1da9337223081f70cf88b420060039d6e/app/layout.tsx), [app/globals.css](https://github.com/vercel/nextjs-postgres-auth-starter/blob/fde8ecf1da9337223081f70cf88b420060039d6e/app/globals.css), [login/page.tsx](https://github.com/vercel/nextjs-postgres-auth-starter/blob/fde8ecf1da9337223081f70cf88b420060039d6e/app/login/page.tsx), [official documentation or demo](https://nextjs-postgres-auth.vercel.app).

Next App Router composition places Geist in the root layout and contains sign-in in a centered surface with larger horizontal padding at the small breakpoint. Global CSS is minimal. Selected files do not establish a full theme or motion system. Reuse the account-page hierarchy as a study. Its older authentication stack is a separate architectural choice. Verify form semantics and narrow widths independently.

## anthropics/skills

**Set** — Requested source\
**Revision** — [`e4bb5d960d87126ff3b3a8af1a104b7db67560ba`](https://github.com/anthropics/skills/commit/e4bb5d960d87126ff3b3a8af1a104b7db67560ba)\
**Inspected** — [README](https://github.com/anthropics/skills/blob/e4bb5d960d87126ff3b3a8af1a104b7db67560ba/README.md), [frontend-design/SKILL.md](https://github.com/anthropics/skills/blob/e4bb5d960d87126ff3b3a8af1a104b7db67560ba/skills/frontend-design/SKILL.md), [frontend-design/LICENSE.txt](https://github.com/anthropics/skills/blob/e4bb5d960d87126ff3b3a8af1a104b7db67560ba/skills/frontend-design/LICENSE.txt).

The frontend-design skill uses a short activation contract and a staged design workflow. Its implementation is instructions, so it proposes type and layout decisions without supplying a responsive component or accessible runtime. Extract the idea of grounding the visual concept in the subject and working from direction to polish. Author independent wording and validate any resulting interface in browsers.

## tailwindlabs/headlessui

**Set** — Additional active source\
**Revision** — [`eea57cf46fd6767ed1059012f7073b88eb159fba`](https://github.com/tailwindlabs/headlessui/commit/eea57cf46fd6767ed1059012f7073b88eb159fba)\
**Inspected** — [README](https://github.com/tailwindlabs/headlessui/blob/eea57cf46fd6767ed1059012f7073b88eb159fba/README.md), [dialog/dialog.tsx](https://github.com/tailwindlabs/headlessui/blob/eea57cf46fd6767ed1059012f7073b88eb159fba/packages/%40headlessui-react/src/components/dialog/dialog.tsx), [official documentation or demo](https://headlessui.com/react/dialog).

The client Dialog composes focus trap, title and description state, transitions and dismissal logic. Focus restoration and tab locking are explicit, with touch-aware focus handling. Use a headless primitive for behavior and supply your own responsive panel, contrast, typography and motion policy. Exercise Escape and touch behavior after styling.

## radix-ui/primitives

**Set** — Additional active source\
**Revision** — [`eb3a2b7091293e27df8f9ba906632d8daa3d81a3`](https://github.com/radix-ui/primitives/commit/eb3a2b7091293e27df8f9ba906632d8daa3d81a3)\
**Inspected** — [README](https://github.com/radix-ui/primitives/blob/eb3a2b7091293e27df8f9ba906632d8daa3d81a3/README.md), [src/dialog.tsx](https://github.com/radix-ui/primitives/blob/eb3a2b7091293e27df8f9ba906632d8daa3d81a3/packages/react/dialog/src/dialog.tsx), [official documentation or demo](https://www.radix-ui.com/primitives/docs/components/dialog).

The Dialog implementation separates trigger, portal and content, with focus scopes and branch tracking. Trigger relationships expose expanded state and control target. Add visible title, clear close affordance, suitable panel sizing and reduced-motion styling. Primitive semantics still need verification in nested application overlays.

## vercel/commerce

**Set** — Historical comparison\
**Revision** — [`f7521d57d29f0eb3d23c1399cf9bb299d61fcd21`](https://github.com/vercel/commerce/commit/f7521d57d29f0eb3d23c1399cf9bb299d61fcd21)\
**Inspected** — [README](https://github.com/vercel/commerce/blob/f7521d57d29f0eb3d23c1399cf9bb299d61fcd21/README.md), [app/page.tsx](https://github.com/vercel/commerce/blob/f7521d57d29f0eb3d23c1399cf9bb299d61fcd21/app/page.tsx), [app/globals.css](https://github.com/vercel/commerce/blob/f7521d57d29f0eb3d23c1399cf9bb299d61fcd21/app/globals.css), [official documentation or demo](https://vercel.com/templates/next.js/vercel-shop).

The archived storefront uses composed server-rendered route sections and a product grid. Global styles define focus rings, a dark color scheme and adaptive borders. Use the separation of a featured grid and shared shell as historical reference. The inspected navigation implementation file did not load, and this project does not count toward active additions.

## hasral/dashral

**Set** — Additional active source\
**Revision** — [`ff3fc7bfa8fe923d572f8b92d5eb5e21fed0d29a`](https://github.com/hasral/dashral/commit/ff3fc7bfa8fe923d572f8b92d5eb5e21fed0d29a)\
**Inspected** — [README](https://github.com/hasral/dashral/blob/ff3fc7bfa8fe923d572f8b92d5eb5e21fed0d29a/README.md), [styles/globals.css](https://github.com/hasral/dashral/blob/ff3fc7bfa8fe923d572f8b92d5eb5e21fed0d29a/packages/ui/src/styles/globals.css), [components/data-table.tsx](https://github.com/hasral/dashral/blob/ff3fc7bfa8fe923d572f8b92d5eb5e21fed0d29a/packages/ui/src/components/data-table.tsx), [official documentation or demo](https://dashral.com).

Shared CSS defines dark variants, radius, motion timings and a reduced-motion mode. The client data table uses container breakpoints, filter chips, visible counts and accessible names for compact controls. Carry filter state and labels through independent table/container widths. Distinguish open components and commercial blocks; verify keyboard paths and fetch/export behavior in context.

## adobe/react-spectrum

**Set** — Additional active source\
**Revision** — [`aadf9e27c03df966bc8caa4ae1d8f06d894b2aa2`](https://github.com/adobe/react-spectrum/commit/aadf9e27c03df966bc8caa4ae1d8f06d894b2aa2)\
**Inspected** — [README](https://github.com/adobe/react-spectrum/blob/aadf9e27c03df966bc8caa4ae1d8f06d894b2aa2/README.md), [src/ComboBox.tsx](https://github.com/adobe/react-spectrum/blob/aadf9e27c03df966bc8caa4ae1d8f06d894b2aa2/packages/react-aria-components/src/ComboBox.tsx), [official documentation or demo](https://react-aria.adobe.com/ComboBox).

React Aria ComboBox composes collection, label and focus state and exposes trigger width and interaction state through CSS. This is an unstyled component layer. Implement visual hierarchy, themes, responsive list placement and motion in the host. Test filtering, touch and keyboard behavior with real data and assistive technology.

## vercel/shop

**Set** — Additional active source\
**Revision** — [`ed8afb2135789f21b77d01b24747c02405e50d3e`](https://github.com/vercel/shop/commit/ed8afb2135789f21b77d01b24747c02405e50d3e)\
**Inspected** — [README](https://github.com/vercel/shop/blob/ed8afb2135789f21b77d01b24747c02405e50d3e/README.md), [home route](https://github.com/vercel/shop/blob/ed8afb2135789f21b77d01b24747c02405e50d3e/app/page.tsx), [stylesheet](https://github.com/vercel/shop/blob/ed8afb2135789f21b77d01b24747c02405e50d3e/app/globals.css), [container](https://github.com/vercel/shop/blob/ed8afb2135789f21b77d01b24747c02405e50d3e/components/ui/container.tsx), [official storefront](https://template.vercel.shop).

The App Router home composes a bounded introduction and compact product grid. At medium widths the hero reserves an aspect-ratio layer and scales its heading. The shared container owns site gutters and max width. Its theme ties semantic color roles and Geist type to CSS variables. The examined home layout uses semantic sections and a main headline. The selected paths establish layout and typography patterns, with motion behavior and end-to-end accessibility left to the implementation audit. Reuse the idea of stable responsive geometry and data-first sections. Shopify and the repository's tooling requirements make the starter a poor drop-in for unrelated apps.
