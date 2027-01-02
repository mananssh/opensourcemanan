---
type: fix
summary: Geetdle — stop the marquee backdrop layer collapsing to 0×0 (was invisible)
---

The film-still backdrop never actually showed: `.gd-hero > *` (which lifts hero
content above the backdrop) has the same specificity as `.gd-art` but comes
later in the stylesheet, so it overrode the art layer's `position: absolute` with
`position: relative` — collapsing it to 0×0 with no painted area. The image and
opacity were fine all along. Excluding `.gd-art` from that rule
(`.gd-hero > *:not(.gd-art)`) keeps the layer absolutely positioned, so the daily
still now renders behind the marquee.
