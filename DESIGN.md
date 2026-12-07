# JobTrust design system

## Direction

An editorial evidence review. The public page opens with an asymmetric type composition and a layered credential object. The signed-in app presents records, findings, and next steps as a reading surface, with restrained controls and clear sections.

## Color

| Token | Value | Use |
| --- | --- | --- |
| Paper | #F7F5F0 | Primary background |
| Sheet | #FFFFFF | Form and record surfaces |
| Ink | #141413 | Primary type |
| Emerald | #0F6E60 | Primary controls and links |
| Amber | #814606 | Warning text on a light tint |
| Crimson | #922E3A | Risk text on a light tint |
| Obsidian | #1C2925 | Public contrast sections, account panel, dashboard header |

Dark mode uses charcoal-green surfaces and adjusts text and interactive accents for contrast. Risk levels retain labels and counts across themes.

## Type and layout

Instrument Serif sets editorial titles. DM Sans handles navigation, labels, and body copy. JetBrains Mono marks scores and dates. Tamil titles fall back to a local Tamil-capable face. Surface borders are thin and shadows are limited to floating controls and the credential illustration.

The public page follows the opening, fictional scan example, review steps, verification directory, evidence and privacy guidance, questions, and a closing action. The account screens pair a dark reading panel with a single form. Signed-in pages prioritize the scan form, history, evidence, or moderation queue, depending on the route.

## Motion and 3D

The public opening uses a brief staggered spring. The credential loads separately on larger, fine-pointer devices when visible. Its layered geometry renders at a capped device-pixel ratio. The still credential is the default for phones, reduced motion, constrained hardware, and WebGL failures. Scroll reveals use partial opacity, and forms and navigation stay in the normal document flow.
