# Responsive specification

| Breakpoint | Width | Navigation | Layout |
|---|---|---|---|
| Phone | < 640px | Top bar (emblem, streak, XP, quills, bell, More) + 5-tab bottom bar | Single column, 16px gutters, bottom padding for the tab bar and safe area |
| Large phone / small tablet | 640–767px | Same as phone | Wider column, 24px gutters, two-column card grids |
| Tablet | 768–1023px | Same as phone, plus search field in the top bar | Two-column grids; story cards 2-up |
| Laptop | 1024–1279px | Sidebar (252px) replaces top logo and bottom bar; avatar in top bar | Content column up to 1240px, 40px gutters |
| Desktop | ≥ 1280px | Sidebar | Home adds the "Your learning path" panel (340px) beside the main column |

Rules:
- Every screen is built mobile-first; tested at 390px, 768px, 1280px and 1440px.
- Tap targets are at least 44×44px (buttons 44–56px tall, nav items 44px).
- The lesson player keeps the same structure everywhere: progress on top, content in a 768px column, the check bar fixed at the bottom with the phone safe area respected.
- Dialogs become bottom sheets on phones.
- Tables scroll horizontally inside their card on small screens instead of squashing columns.
- Illustrations crop from the centre (`slice`) on narrow screens so the main subject stays visible.
- Text never goes below 12px; body text is 16px on every device; users can choose larger text in Settings.
