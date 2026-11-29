# Frontend skill acquisition report

Completed 28 November 2026. This work captured reusable workspace guidance and verified a standalone example in Chromium. The skills are persistent files and their behavior comes from instructions and references.

## Research highlights

Five requested repositories, five additional maintained repositories, and one archived historical comparison were inspected. Actual README, license information, selected implementation and revision IDs are recorded in [repository research](REPOSITORY_RESEARCH.md) and [license attribution](LICENSE_ATTRIBUTION.md).

| Repository | Lesson carried into the skills |
| --- | --- |
| shadcn/ui | Own the source and centralize sidebar width, state and responsive slots. |
| Magic UI | Treat list entrance and layout motion as feedback and verify every effect's fallback. |
| Tremor | Use a compact legend, explicit units and comparable numerals. Supply a text or table equivalent for chart data. |
| Vercel PostgreSQL Auth Starter | Give the account flow one clear task surface, predictable padding and a distinct alternative action. |
| Anthropic Skills | Use a descriptive trigger with a short workflow. Separate deep references from the entry point. |
| Headless UI | Pair an unstyled dialog's behavior with deliberate presentation. Test touch and keyboard focus. |
| Radix Primitives | Compose dialog parts and test focus restoration when overlays nest. |
| Dashral | Maintain filter meaning and action names when a toolbar collapses by container width. |
| React Spectrum | Keep collection, selected value and interaction states explicit in complex controls. |
| Vercel Shop | Reserve stable media space and let a shared container own horizontal rhythm. |
| Vercel Commerce | Historical reference for composing a featured grid from server-rendered sections. |

## Workspace deliverables

- Eight skills with YAML frontmatter, workflows, acceptance checks, applied examples and pinned references. [Activate each skill](SKILLS_INDEX.md).
- A reusable Antigravity frontend rule and detailed standards for [design principles](DESIGN_PRINCIPLES.md) and [component patterns](COMPONENT_PATTERNS.md).
- [Ten template blueprints](TEMPLATE_LIBRARY.md) for SaaS landing pages, SaaS dashboards, AI applications, cybersecurity platforms, developer portfolios, fintech dashboards, healthcare applications, educational platforms, startup websites and admin panels.
- A [100-point rubric](QUALITY_RUBRIC.md), a small original [Fieldnote example](examples/workflow.html), and rendered screenshots.

Workspace validation parsed the eight skill frontmatters and the rule frontmatter, confirmed the required references and documents, and resolved 52 local Markdown links with zero errors. Actual discovery in Antigravity was outside this run.

## Browser audit of Fieldnote

Playwright ran Chromium 159.0.8154.6 against the local HTML at 900 px height with reduced motion enabled. Visual review led to a smaller desktop headline and narrower tablet data grouping. A 200% root font-size stress test exposed 494 px of document width in a 375 px viewport. The wrapping and CTA sizing fix brought the document back to 375 px, with long sample content still visible.

| Viewport | Screenshot | Columns | Document width | Axe violations | Local load |
| --- | --- | ---: | ---: | ---: | ---: |
| 375 px | [375](audit-evidence/fieldnote-375.png) | 1 | 375 px | 0 | 15 ms |
| 768 px | [768](audit-evidence/fieldnote-768.png) | 1 | 768 px | 0 | 10 ms |
| 1024 px | [1024](audit-evidence/fieldnote-1024.png) | 2 | 1024 px | 0 | 10 ms |
| 1440 px | [1440](audit-evidence/fieldnote-1440.png) | 2 | 1440 px | 0 | 9 ms |

Each width passed the keyboard sequence, CTA and navigation anchor checks, disclosure open and close, and the large-text stress test. Layout shift was 0 in each recorded load. The example uses 3,306 bytes of local HTML with inline CSS, system fonts and native interactions. The measured times describe local file execution.

| Category | Score | Evidence and deductions |
| --- | ---: | --- |
| Hierarchy | 14/15 | The primary CTA is easy to identify. At 1440 px the display headline still draws more attention than the evidence panel. |
| Typography | 9/10 | Serif headings and sans text separate roles. The short panel title wraps to two lines at desktop widths. |
| Layout and spacing | 14/15 | Gutters and rows align. The tablet evidence panel fills the available width, leaving extra space beyond its 32 rem fact group. |
| Brand identity | 9/10 | The warm paper and dark green treatment fits the field-note concept. The single page exercises only the wordmark, type and palette. |
| Component consistency | 10/10 | The links, action, labels and disclosure use a shared small palette and consistent focus treatment. |
| Responsiveness | 15/15 | All four widths reflow without page overflow, including the 200% text stress case. |
| Accessibility | 8/10 | Keyboard and visible focus passed. Automated checks covered the configured WCAG A/AA tags. Screen-reader and physical-touch behavior were outside this run. |
| Interaction | 5/5 | Links and the native disclosure respond to keyboard and pointer without added animation. |
| Performance | 5/5 | Zero observed layout shift and local load completion within 15 ms across the four runs. |
| Functional completeness | 5/5 | All links and both disclosure states work for the declared demo flow. |
| **Total** | **94/100** | **Scoped to Fieldnote in Chromium.** |

## Compatibility and limitations

Registry paths, primitive backends, Tailwind versions and motion imports vary. Radix, Headless UI and React Aria solve related behavior with different component contracts. Tremor’s code and hosted commercial offerings have separate scopes. Vercel Shop assumes Shopify and documents Node 26 and pnpm 12, while JobTrust uses npm and Node 24.

Official docs and public previews were examined where available. The older auth starter preview returned 404, the Dashral primary site could not be fetched through the research tool, and archived Commerce’s live storefront and selected navbar source were unavailable. Upstream applications were studied from source and available previews. The four-viewport audit covered the original example only. Firefox, WebKit, screen readers, physical devices and network performance remain outside this audit.

JobTrust’s redesign, pending hosted email verification, and database policy verification remain separate work. The research deliverables are contained in the skill and rule directories and this documentation tree.
