# How this project was built with AI: WorkRadar

WorkRadar puts a team lead's day on one screen. It was built on 17 and 18 December 2026.

## AI tools used
| Tool | What it was used for |
|---|---|
| Claude Code (an AI helper that works on the project files) | The plan, pretend data, app code, testing, documents and saving to GitHub |
| Google Stitch (AI screen designer) | The first light-blue screen designs, later replaced |
| ChatGPT | Feature ideas (the exact prompts and answers are not recorded) |
| Google Gemini API (a way for an app to ask Google's AI) | The AI summary and Risk Radar inside the app |

Other services: GitHub (stores the code) and Vercel (puts the app online).

## The most important prompts
Wording is shortened.
1. **"I'm a complete beginner... explain in plain English... ask about the product, not technology."** Produced `CLAUDE.md`, the standing instructions for Claude.
2. **"Write a PRD of at most 2 pages... All data is mock data."** Produced the product plan (PRD: what is being built and why), after three questions about users and priorities.
3. **"Create the mock data... include exactly 3 urgent, 2 blocked, 5 done today, 1 snoozed."** Produced pretend data whose totals I could check.
4. **"I tested every page... WORKS / BROKEN / MY IDEAS."** Produced seven fixes, made and checked one at a time.
5. **"Redesign the look only... copy the attached photo."** Produced the dark purple design.
6. **"Dashboard cleanup... new pages: Team, Activity, Reports, AI Insights."** Produced a simpler Dashboard and the new pages.
7. **"Add real AI with Gemini... If the AI fails, show a counting summary labelled Offline."** Produced the AI summary and Risk Radar.
8. **"Save the last AI result and show it instantly... refresh it quietly."** Produced a much quicker-feeling AI card.

## What I changed or decided myself
- I chose a software team lead as the user, with blocked people as the first priority.
- I picked my extra features: the Nudge button, then the blocked timer and "who is overloaded". Claude also suggested ideas during the build.
- I set the team at 6, then changed it to 8.
- I tested the app and reported what was broken, for example that snoozing hid a blocked person and the overload bar ignored most work.
- I dropped the first light design for a dark purple one, and sent it back to get closer to my reference photo.
- I added a Team Health Score, Standup summary and Focus mode, then removed all three.
- I added the Team, Activity, Reports and AI Insights pages.
- I moved from a summary written by fixed rules to real Gemini AI, keeping an "Offline" version as backup.
- I rejected a header count that did not match what I meant by "open".
- I chose to publish the code publicly, with my name in the plan.

## Key trade-offs
| Choice | Gained | Given up |
|---|---|---|
| Plain web files | Nothing to install; easy to open | No shared accounts or database |
| Pretend data | Safe to show; totals can be checked | No real Slack, Jira, GitHub or Email |
| Clicks saved in the browser | Simple, no login | Not shared between devices |
| Gemini key kept in Vercel | The key is not in the code | AI works only online; anyone with the link can use the allowance |
| Lighter AI model tried first, with backups | Faster, fewer failures | Possibly simpler writing |
| Show the last AI answer at once | No long wait | It can be briefly out of date |

## Technical concepts used
| Concept | In plain words | Where |
|---|---|---|
| HTML, CSS, JavaScript | The page's content, look and behaviour | `index.html`, `css/`, `js/` |
| Mock data | Made-up information that stands in for real tools | `js/data.js` |
| Design system | Agreed colours, fonts and shapes | `design/DESIGN.md` |
| Responsive layout | The screen rearranges itself for phones | `css/styles.css` |
| localStorage | A small memory inside your browser | Your actions and the last AI answer |
| Server function | A small program that runs online, not in your browser | `api/ai.js` |
| Environment variable | A private setting kept by the host, used for the key | Vercel |
| API | A way for one program to ask another for something | The Gemini call |
| Fallback | A backup when the first way fails | "Offline" summary, backup models |
| Git commit and GitHub | A saved snapshot, and the online home for snapshots | Project history |
| Deployment | Putting the app online | Vercel |
| Automated test | A script that clicks through the app and checks results | `docs/CHECKS.md` |

## What did not work or is untested
- Gemini sometimes answered "busy", so retries and backup models were added.
- Some mistakes were caught by Claude's own tests and fixed, for example shared screen pieces removed by accident.
- Not tested: a real phone, other browsers, and pasting from the Copy buttons.
- The saved-answer speed-up was tested with a stand-in AI, not real Gemini.
