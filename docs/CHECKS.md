# WorkRadar checks

Tested 17 December 2026 in Microsoft Edge (hidden window). Phone view was tested at phone width, not on a real phone.

| # | WorkRadar must... | Result |
|---|---|---|
| 1 | Show a dashboard with attention, blocked, top work and today's events | PASS |
| 2 | Show a summary with correct counts, labelled as not live AI | PASS |
| 3 | Write the summary with real AI, as the brief asks ("AI-generated") | FAIL |
| 4 | Show a priority feed (blocked, then due within 24 hours, then urgent) with source and status filters | PASS |
| 5 | Rank deadlines at risk second, with a "Due today" or "Due tomorrow" tag | PASS (fixed and retested) |
| 6 | Search by words, person or source, and say when nothing matches | PASS |
| 7 | Show a details page for an item | PASS |
| 8 | Assign an item to a person | PASS |
| 9 | Mark an item done and update the summary | PASS |
| 10 | Snooze for 1 hour, until tomorrow or next week, and bring it back afterwards | PASS |
| 11 | Draft a Nudge message and show "Nudge sent to ..." | PASS |
| 12 | Copy the Nudge message with the button | NOT TESTED (hidden browser blocks copying) |
| 13 | Show how long each person has been blocked | PASS |
| 14 | Show who is overloaded | PASS |
| 15 | Show the empty screen when nothing is urgent or blocked | PASS |
| 16 | Show the error screen when data can't be read, with "Try again" | PASS |
| 17 | Fit a phone screen, with the menu at the bottom | PASS |
