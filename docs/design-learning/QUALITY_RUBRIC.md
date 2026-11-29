# Frontend quality rubric

| Category | Maximum | Evidence required |
| --- | ---: | --- |
| Visual hierarchy | 15 | Primary task, action priority, reading order and current state visible |
| Typography | 10 | Inspect actual copy, type roles, body measure, localization and zoom |
| Layout and spacing | 15 | Inspect alignment, grouping, gutters, clipping and whitespace |
| Brand identity | 10 | Compare the rendered design with audience, product and visual premise |
| Component consistency | 10 | Compare states and variants across routes and themes |
| Responsiveness | 15 | Inspect public and protected journeys at 375, 768, 1024 and 1440 px |
| Accessibility | 10 | Keyboard and focus walkthrough, contrast checks and axe when available |
| Interaction quality | 5 | Observe feedback, focus transitions, reduced motion and error recovery |
| Performance | 5 | Measure load and shifts, record environment, inspect media size and runtime cost |
| Functional completeness | 5 | Operate links, buttons, forms and critical data states end to end |
| **Total** | **100** | Target **90 or above**, with critical barriers resolved |

## Audit procedure

Record revision, route, fixture, viewport, browser and theme. Save paired screenshots at 375, 768, 1024 and 1440 CSS px. Compare widths using `document.documentElement.scrollWidth`, inspect clipped focus, collapsed menus, overlay placement and shift after delayed media. Test keyboard, touch-size targets, long labels, reduced motion and zoom. For contrast use WCAG 2.2 reference criteria, including 4.5:1 normal text and 3:1 large text where applicable. Run axe on representative states and log findings separately from manual testing. [WCAG 2.2](https://www.w3.org/TR/WCAG22/)

Use full points when a category meets its evidence standard and zero for a demonstrated category failure. Use integer deductions for specific observed defects or gaps in an otherwise evidenced category. Mark categories with no evidence unscored and report a provisional subtotal and denominator. For each deduction record route, viewport, reproduction and proposed fix. Retest comparable data states after authorized changes. A blocked core path prevents acceptance even with a high score.

| Evidence ID | Route and state | Width/browser | Observation and artifact | Score impact |
| --- | --- | --- | --- | --- |
| Fill after rendering | First useful journey | 375 / 768 / 1024 / 1440 | Include screenshot and observed behavior | Cite category and points |

JobTrust’s visual audit is deferred until the user reviews the skill inventory and authorizes interface work. No JobTrust design score has been assigned.
