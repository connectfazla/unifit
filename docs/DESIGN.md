# Unifit design

## Direction

Unifit is a field guide for students comparing international degrees. The first decision is whether the published English minimum and annual cost are within reach. Put the degree, test, score and budget together so the student can answer only what they know. Put the country guides directly below for students still choosing a destination.

The original campus scene uses the shapes of a clock tower, distant roofs and leafy trees to suggest a place to study. It depicts a fictional campus. The folded U mark echoes the open pages of a book. Warm paper, evergreen ink and a single amber sun leave the forms and facts easy to read. The flags are local SVGs from [flag-icons](https://github.com/lipis/flag-icons). The country name always carries the meaning.

## Mobbin research

| Reference | Observation and application |
| --- | --- |
| [Booking.com home search](https://mobbin.com/screens/bf861069-1a3a-4943-aa93-478f0ec88a4b?utm_source=codex&utm_medium=ai-assistant&utm_source_platform=mcp) | One horizontal search bar bridges the introductory area and browsing content. Use distinct labels for the four inputs and one submit button. |
| [Booking.com flight results](https://mobbin.com/screens/01fbfc74-2130-47da-88da-7f0f7b8a78ac?utm_source=codex&utm_medium=ai-assistant&utm_source_platform=mcp) | A left filter rail stays in context while the eye scans repeated cost positions. Give annual tuition and the one-time fee separate columns. |
| [Coursera search](https://mobbin.com/screens/6e31b592-6cea-4b9e-b1ef-f7bf4d8e92c4?utm_source=codex&utm_medium=ai-assistant&utm_source_platform=mcp) | Labels group related checkboxes alongside the results. Keep fee and instruction-letter conditions together and explain the abbreviation. |
| [Coursera filtered results](https://mobbin.com/screens/69ce3b55-5d49-4115-a760-805d564b1db4?utm_source=codex&utm_medium=ai-assistant&utm_source_platform=mcp) | The active selection has an adjacent reset. Keep a visible Clear all action with the controls and show an active filter count on narrow screens. |
| [Revolut country picker](https://mobbin.com/screens/df56220c-1995-4ae9-8212-56e87f15061d?utm_source=codex&utm_medium=ai-assistant&utm_source_platform=mcp) | Consistent flag positions help people find familiar names. Show the entire set of eight destinations as equal-weight links. |
| [Duolingo onboarding](https://mobbin.com/flows/b0b4f93f-5637-46ec-9d77-49ecda6b991d?tab=screens&utm_source=codex&utm_medium=ai-assistant&utm_source_platform=mcp) | Language choice comes before level feedback. Ask for the test first, clear a stale score when the test changes, and allow a blank score for exploration. |
| [Airbnb listing detail](https://mobbin.com/screens/cd605803-b697-4c92-872c-c8dba1e5ca73?utm_source=codex&utm_medium=ai-assistant&utm_source_platform=mcp) | A strong title establishes the subject and a separate panel groups actions. Keep official university links and degree shortcuts beside the requirements. |
| [Stripe comparison section](https://mobbin.com/sites/sections/1364b8ea-7265-4526-9caf-40b29f2128e7?utm_source=codex&utm_medium=ai-assistant&utm_source_platform=mcp) | Repeated labels and aligned pricing make differences easy to spot. Give every result the same metric order, including when a value is unknown. |

## Type, color and space

Locally served Instrument Serif sets page titles at 48–74 px and the home title at 54–109 px. Italic marks the personal part of the home title. DM Sans carries section headings at 24–32 px, result names at 21–25 px, leads at 16–20 px, body and controls at 16 px, labels at 14–15 px and citations at 13 px. Data numbers use tabular figures.

| CSS token | Color | Use |
| --- | --- | --- |
| --ink | #102f2b | Titles and values |
| --muted | #506663 | Supporting text |
| --green | #006856 | Links, buttons and mark |
| --mint | #e8f5ef | Score groups and degree labels |
| --paper | #fffefa | Page |
| --line | #d6e2dc | Decorative separators |
| --edge | #7c918b | Control boundaries |

Use white on green for primary actions. A 3 px blue outline (#155fc7) with a 4 px offset marks keyboard focus. The desktop content measure is 1160 px and reading pages stop at 740 px. Start with 4 and 8 px for small gaps, 12–18 px between related controls, 24–32 px for panels and 56–88 px between sections. At 800 px the filter rail becomes a disclosure and fields pair up. At 600 px result metrics stack into label and value rows.

## Components and evidence

- The homepage form sends a GET request to the static search page. The single TypeScript island keeps country, degree, test, score, budget, free and moi in the URL, announces counts and supports a keyboard jump to the matches. With scripts disabled, the directory remains readable.
- A result represents one university and one degree level. The score is the minimum for the selected test. All filters must match the same record. Missing values say “Not verified yet” and fail any active condition that needs them.
- Each university section groups tests and conditions under their admissions source. The fee uses the international amount when stated, including zero, then the base amount. Tuition and fees keep local currency first. The rate link leads to the country evidence and conversion date. An unverified rate cannot qualify a non-USD value for a dollar budget.
- A guide presents visa, work, intakes, funds, indicative tuition and source links. The guide lists up to eight universities, prioritizing reported international enrollment and breaking ties alphabetically. This avoids implying that the directory measures academic quality.
- A sample notice distinguishes fixture figures from admissions evidence. Example links use the reserved example.org domain. Run `UNIFIT_DATA=sample npm run build` for a reproducible all-sample preview. A normal build reads real files first and joins every matching requirements part. A real base file without matching requirements contributes no university pages.
