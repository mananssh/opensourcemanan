---
type: fix
summary: Geetdle — make the marquee film-still backdrop actually visible
---

The burnt-in backdrop was darkened so heavily (one shared filter, `brightness(0.74)`)
that on the dark canvas it vanished into the velvet. Split the treatment per
theme — a brighter, less-darkened dark variant — lifted the opacity
(`--art-op` 0.44→0.62 dark, 0.28→0.42 light) and widened the visible core of the
feather mask, so the daily still now reads behind the marquee in both modes while
staying warm-toned and feathered (not a flat photo).
