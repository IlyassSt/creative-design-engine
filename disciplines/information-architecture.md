---
id: disciplines/information-architecture
type: discipline
title: Information architecture
summary: "Structuring content and navigation so people can find, understand and predict where things are: content inventories, grouping, labelling, navigation patterns and wayfinding."
categories: [all]
tasks: [initialize, audit, redesign, design, review, specify]
keywords: [information architecture, ia, navigation, sitemap, menu, structure, labels, findability, wayfinding, content strategy]
related: [disciplines/composition-hierarchy, disciplines/interaction-design, disciplines/platform-conventions, intelligence/project-discovery]
---

# Information architecture

Information architecture (IA) is the structure behind the screens: what content and functions exist, how they are grouped, what they are called, and how people move between them. A beautiful interface over a confused structure still fails, because users cannot form a mental model of where things live. IA decisions come before page design and constrain it.

## Core principles

**Start from an inventory and tasks, not a page list.** List every content type and function (an inventory or audit), then the top tasks users come to do. Rank tasks by frequency and importance; the top 3–5 tasks should be reachable from the entry point in one interaction. Pages are the output of this structure, not the input.

**Group by the user's model, not the org chart.** Users look for "Billing", not "Finance Operations Team". Card sorting (open sort to discover groupings, closed sort to validate) and tree testing (can users find X in this hierarchy without visual design?) are cheap methods that reveal mismatches. For a quick heuristic version, write each candidate group label and ask whether a newcomer could predict what is inside.

**Labels are the interface.** Use specific, familiar words: "Pricing" over "Plans & Solutions", "Invoices" over "Documents". Avoid clever names for navigation — creativity belongs in content, not in wayfinding. Keep label grammar consistent (all nouns or all verbs) and front-load the distinguishing word.

**Breadth versus depth.** Broad, shallow hierarchies (more items per level, fewer levels) usually outperform deep ones because each click costs certainty. A practical range is 5–9 top-level items for websites, 3–5 for mobile tab bars (iOS and Material guidance), and deeper structures only where content volume demands it — then supported by search.

**Navigation types each have a job.**
- *Global navigation:* top-level sections, consistent on every page.
- *Local navigation:* siblings within a section (sidebar, tabs).
- *Contextual links:* related content inside the body.
- *Utility navigation:* account, settings, language, help.
- *Breadcrumbs:* location in deep hierarchies; useful for e-commerce and documentation, unnecessary in flat sites.
- *Search:* essential beyond roughly 100 content items, and a primary path in documentation, commerce and SaaS with many objects (with command palettes as the power-user form).

**Wayfinding answers three questions** on every screen: Where am I? (current-location indicator, page title, `aria-current="page"`), What is here? (clear heading and summary), Where can I go? (visible navigation and next steps).

**URLs and titles are part of IA.** Readable, stable URLs mirror the hierarchy (`/docs/components/button`); page `<title>` follows "Page – Section – Product" so tabs and history are scannable.

**Progressive disclosure.** Show what most people need, reveal advanced options on demand (accordions, "Advanced" sections, detail panels). Disclosure must not hide things users need frequently; measure before burying.

**Consistent object model in products.** In SaaS, IA is the object model: projects contain tasks; tasks have assignees. Name objects once and use the same names in navigation, headings, buttons, URLs and API. Inconsistent nouns ("workspace" vs "team" vs "org" for the same thing) are a top source of confusion.

## Application by context

- **Corporate:** audience-based or task-based top level ("Services", "Industries", "About", "Careers", "Contact") with no more than 7 items; contact and trust information within two interactions from anywhere.
- **Marketing and landing pages:** IA is narrative order within one page: problem → value → proof → detail → action. Anchor navigation only if the page is long; keep the CTA persistent.
- **SaaS:** sidebar for primary objects, top bar for global search, account and switching; settings separated into personal versus workspace scopes.
- **Dashboards:** organise by question ("How are we doing?" → overview; "Why?" → drill-down), with filters that persist across views and a clear time-range control.
- **E-commerce:** faceted navigation is the IA; categories reflect how shoppers think (by use, by room, by size), with filters showing counts and avoiding zero-result combinations.
- **Mobile apps:** a tab bar with 3–5 destinations, each preserving its own navigation stack; secondary items in a profile or "More" area.
- **Documentation and AI assistants:** search-first, plus a clear outline; assistants need a visible history structure (conversations, projects) and predictable placement of settings and sources.
- **Storytelling and portfolio:** a simple index (work, about, contact) and strong sequencing within case studies; let navigation stay quiet so the work leads.
- **Event platforms:** time-based IA (schedule by day/track), speakers, venue and registration; the current/next session is the top task during the event.

## Common mistakes

- Navigation mirroring internal departments.
- Ambiguous labels ("Resources", "Solutions", "Explore") holding unrelated content.
- Mega-menus with 60+ links that substitute volume for structure.
- Hamburger menus on desktop where space exists to show 5–7 items, which reduces discoverability.
- Different names for the same object in different places.
- Deep nesting (4+ levels) without breadcrumbs or search.
- No current-location indication, so users cannot tell which section they are in.
- Redesigning visuals while keeping a broken structure, then wondering why metrics do not move.

## Verification

- Produce a sitemap or object map and count levels: top level ≤ 7 items on websites, ≤ 5 tab destinations on mobile.
- Top tasks: each is reachable in ≤ 2 interactions from the main entry point (walk it, count clicks).
- Tree test (even informal, 5 participants or an LLM-simulated naive user given only labels): ≥ 80% success finding each top task.
- Every page has a unique, descriptive `<title>` and an `h1`; navigation marks the current page with `aria-current="page"`.
- Glossary check: grep UI strings for synonyms of each core object; one term per concept.
- Search exists and returns relevant results if the content count exceeds roughly 100 items.
- URLs are human-readable and reflect hierarchy; no orphan pages (every page linked from at least one navigation path).
