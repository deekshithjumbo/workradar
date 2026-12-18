# PRD: WorkRadar

## Problem statement
Software team leads check Slack, Jira, GitHub and Email one by one to learn what is going on. This takes time every morning, and blocked people are often noticed late. WorkRadar puts the team's day on one screen.

## Target users
- **Main:** a software team lead managing 8 people, using a laptop at the desk and a phone on the move.
- **Also helped:** team members, who get unblocked sooner.

## User personas
- **Priya, engineering team lead.** In meetings most of the day. Wants to know in two minutes who is stuck and what is urgent.
- **Arjun, new team lead.** Still learning what to watch. Wants the app to say what matters first and why.
- **Meera, developer (affected, not a main user).** Often waits for reviews or answers. Wants her lead to notice without chasing.

## User journey
1. Priya opens WorkRadar in the morning.
2. She reads the greeting, AI summary and key numbers.
3. She sees who is blocked at the top of the priority feed.
4. She opens an item to read what happened and where it came from.
5. She assigns it, marks it done, snoozes it, or drafts a nudge.
6. Later she searches for a specific item or person.
7. She returns before the end of the day to check what changed.

## Key pain points
- Information is spread across four tools.
- Hard to tell urgent items from noise.
- Blockers stay hidden inside message threads and comments.
- Catching up after meetings is slow.
- Writing a polite follow-up takes effort, so it gets delayed.

## Success metrics
| Target | How it is checked |
|---|---|
| Name every blocked person within 30 seconds | Timed test with 3 to 5 people |
| Understand the day within 2 minutes | Timed test, then ask them to describe it |
| Find a named item within 15 seconds | Timed search task |
| Complete Assign, Mark Done, Snooze and Nudge without help | 4 of 5 testers succeed |
| Usable on laptop and phone | Run every task on both |

## MVP scope
**In**
- Dashboard with today's top work, what happened today, what needs attention now and who is blocked.
- AI summary, Risk Radar, priority feed with filters, search and item details.
- Blocked timer, deadline countdown, Team, Activity and Reports pages.
- Assign, Mark Done, Snooze and Nudge.
- Empty and error screens.

**Out**
- Real connections to Slack, Jira, GitHub or Email.
- Login, multiple teams and notifications.
- Sending messages from the app.

**Important limits**
- All data is pretend data.
- Actions are remembered only in the browser where they were made. They do not appear on another device.
- AI works only in the online version. Offline, a simple rule-based version is shown and labelled "Offline".

## Assumptions
- The manager leads one software team of 8 people.
- Order of importance: blocked people, then deadlines at risk, then everything else.
- "Blocked" means a person cannot continue until someone acts.
- Nudge writes a draft Slack message. The manager copies and sends it.
- Assign means choosing a team member from a list.
- Snooze hides an item until a chosen later time.
- The blocked timer counts from when the pretend data says the block began, and stands out more strongly over time.
- "Overloaded" means clearly more open items than the rest: at least 2 above the team average.
- The app is in English.
- Plain web files, plus one small online function that keeps the AI key secret.

## Features
**Must-have**
- Dashboard with a Good morning header
- AI summary by Gemini, with Regenerate and an offline fallback
- Risk Radar: AI lists tasks likely to miss their deadline, rated High, Medium or Low
- Priority feed, blocked people first
- Search, with live suggestions as you type
- Item details page
- Assign, Mark Done, Snooze
- Empty and error states
- Dark purple look: sidebar with ☰ on laptop, pill tabs on phone
- Nudge button: drafts a message to a blocked person (our own added idea)
- Blocked timer: shows how long each person has been stuck
- Deadline countdown: green, amber (within 24 hours) or red (overdue)
- Priority feed filters: person, priority, status, overdue and source, with Clear all
- Team page: who is overloaded, workload and Suggest reassignment
- Activity timeline of actions
- Reports: weekly snapshot that can be copied

**Nice-to-have**
- Undo for actions
- "What changed since I last looked"
- Real connections to the four tools
