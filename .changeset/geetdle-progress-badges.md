---
type: feat
summary: Geetdle signed-in progress, archive completion badges, and tamper-proof hint gating
---

Signed-in players now get a per-puzzle record (keyed on the opaque Google
account id — no email/PII stored), surfaced as completion badges on the Geetdle
archive: solved (with guess count), missed, gave up, in progress, or unplayed.
The shared `<AuthButton/>` now appears in the Geetdle header, and anonymous play
is unchanged — the archive and game stay fully open, with a quiet "sign in to
track your progress" nudge.

Hint and answer reveals are now gated on a **server-authoritative** guess count
instead of a client-sent `guessNumber`, closing a leak where a crafted request
(`guessNumber: 8`) could reveal the answer and both hints in a single call.
Signed-in players' counts live in the `geetdle_progress` row; anonymous players'
in a signed, HttpOnly cookie that can only reset — never fast-forward — their
own progress.

Also: the Possibilities panel's dead "+N more" chip is now a working expander —
clicking it reveals the full list (e.g. every still-possible movie) in a scroll
box, with "Show less" to collapse.
