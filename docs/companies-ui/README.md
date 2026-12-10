# Companies page: redesign options (mockups, Dec 2026)

Mockups only; `index.html` is unchanged. They were made by loading the real app with a sample profile
(JC2, interests software, AI and design, one project) and swapping the companies view for `mock.js` + `mock.css`,
so the names, about text, counts and "why it fits" lines are real app data. "Strong / Good fit" labels are placeholders
(they'd come from `SCORE` bands).

## What makes the current page feel cluttered (`1-current-desktop.png`)
- Each organisation is a ~285px block, so only 2–3 fit on a laptop screen and the list is very long to scroll.
- Three controls on every row do similar things: the monogram tick box, the "+ Select" pill and "Apply →" (which opens details).
- The same "why" line repeats on almost every row ("Matches your interest in software & apps…"), so it stops meaning anything.
- The same instruction appears twice (sidebar note and the bar above the tabs).
- Filters are in two places: big field tabs on the right, kind/subcategory dropdowns on the left, plus subcategory chips.
- On mobile the filters and help text fill the whole first screen before any organisation appears.
- Details open inline and push the rest of the list down, so you lose your place.

## Shared changes (in every option)
- **One filter bar on top:** search, Kind, Area and Sort dropdowns, and field chips with counts. On mobile it becomes one
  "Filters · n" button that opens a bottom sheet (`7-mobile-filters.png`).
- **One way to select:** a tick box per organisation. No "+ Select" pill, no "Apply".
- **A floating selection tray** at the bottom: selected logos, the count, how many CVs it will need
  ("1 CV, Startup CV, software & apps · 3 emails", because CVs are per kind + industry), and "Make CVs & emails →".
  It replaces the select bar and the "Selected (n)" hunt in the sidebar.
- **A view switcher** (List / Cards / Quick pick / By area), saved in `S.filt.view`.
- **"Why it fits" only in details**, not repeated on every row; rows get a short fit label instead.

## Option A: List + details side by side (`2-list-desktop.png`, `6-mobile-list.png`), recommended default
Compact rows (name, kind · subcategory, fit label) on the left; clicking a row shows the full about text, why it fits,
website, contact box, source and actions on the right. About 11 organisations per screen instead of 2–3, and you never
lose your place. Keyboard: ↑ ↓ move, Space selects, X hides. On mobile the details open as a full screen (or bottom sheet).
This is the layout job sites use (LinkedIn's two-pane jobs search) and the best for comparing and scanning.

## Option B: Cards (`3-grid-desktop.png`)
Three-column grid with a 3-line description. Good for browsing when you don't know what you want yet; selected cards get a
honey border. About 6–9 per screen. Less good for comparing many.

## Option C: Quick pick (`4-swipe-desktop.png`, `8-mobile-quickpick.png`)
One organisation at a time from your top 20, with Not for me / Maybe later / Select buttons (← ↓ → on a keyboard,
swipe on a phone). Every answer is already a training signal (`S.fb`), so this teaches the ranking fastest and suits
students who freeze in front of 792 options. Should never be the only view: it's slow for 50+ picks.
(Real build: hide the heading on mobile so the buttons sit above the tray.)

## Option D: By area (`5-shelves-desktop.png`)
Netflix-style rows: "Because of your project …" first, then one row per subcategory, each with "See all n →".
Good for discovering subcategories you didn't think of. Horizontal rows hide most items, so it's a starting page, not the main list.

## Suggested plan
1. Shared changes + Option A as the default (biggest win, smallest risk).
2. Add Option C as "Quick pick" (reuses `S.fb`, `slist`, `no`).
3. Cards and By area later, if wanted.
Pagination: keep the "Show more" button (Load more beats infinite scroll for reaching the end and add-company box).

## Research used
- NN/g, Card view vs list view: lists are space-efficient and easy to sort; cards are engaging and group mixed content. https://www.nngroup.com/videos/card-view-vs-list-view/
- NN/g, Cards component: cards fit fewer items per screen than a list. https://www.nngroup.com/articles/cards-component/
- Baymard, horizontal filter toolbars and applied filters: keep applied filters visible and easy to remove; toolbars work with few filter types. https://baymard.com/blog/horizontal-filtering-sorting-design , https://baymard.com/blog/how-to-design-applied-filters
- NN/g, infinite scrolling and alternatives (Load more keeps the end of the page reachable). https://www.nngroup.com/articles/infinite-scrolling-tips/ , https://www.nngroup.com/articles/alternatives-pagination-listing-pages/
- Smashing Magazine on Baymard's testing: Load more + lazy loading worked best. https://www.smashingmagazine.com/2016/03/pagination-infinite-scrolling-load-more-buttons/
- LinkedIn Engineering: members expect the two-pane job search layout. https://engineering.linkedin.com/blog/2020/the-new-linkedin-jobs-experience
- Microsoft list-detail pattern (one pane at a time on small screens). https://learn.microsoft.com/dual-screen/design/list-detail
- NN/g, Bulk actions: select all, contextual action bar, clear feedback. https://www.nngroup.com/videos/bulk-actions-design-guidelines/
- Adobe Spectrum Action bar (bottom bar shown while items are selected). https://spectrum.adobe.com/page/action-bar
