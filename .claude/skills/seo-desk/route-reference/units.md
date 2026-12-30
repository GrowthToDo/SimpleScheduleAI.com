# SEO Desk units reference

## Units

- `change` fields are already percent: `-43.3` means down 43.3 percent. It is null when the earlier
  period had under 20 views. Say "not enough data yet".
- `share`, `clickRate`, `ctr`, `impPct`, `relImpPct` are fractions: `0.46` is 46 percent,
  `-0.0159` is minus 1.6 percent. Read them aloud as percent; do not compute others yourself.
- The overview `clickRate` tile `change` is in percentage points, and `targetPosition` `change`
  is places gained (positive means better; a lower place number is better).
- Dates in text are written "9 November". `through` and `changeDate` are `YYYY-MM-DD`.

