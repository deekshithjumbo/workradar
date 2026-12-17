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
2. She reads a short summary of the day.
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
- Short summary, priority feed, search and item details.
- Blocked timer and "who is overloaded" view.
- Assign, Mark Done, Snooze and Nudge.
- Empty and error screens.

**Out**
- Real connections to Slack, Jira, GitHub or Email.
- Login, multiple teams and notifications.
- Sending messages from the app.

**Important limits**
- All data is pretend data.
- Actions are remembered only in the browser where they were made. They do not appear on another device.
- The summary is assembled by fixed rules, not written by a live AI model. The brief asks for an AI-powered app, so a real AI summary is the first thing to revisit before submission.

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
- Plain web files that open in a browser, with nothing extra to install.

## Features
**Must-have**
- Dashboard
- AI summary (rule-based in this version)
- Priority feed, blocked people first
- Search
- Item details page
- Assign, Mark Done, Snooze
- Empty and error states
- Works on laptop and phone
- Nudge button: drafts a message to a blocked person (our own added idea)
- Blocked timer: shows how long each person has been stuck
- Who is overloaded: a bar per person showing their open work
- Team health score (0 to 100) with the reason it is lower
- Standup summary: yesterday, today and blockers, ready to copy
- Deadline countdown: green, amber (within 24 hours) or red (overdue)
- Focus mode: only the top 3 priorities

**Nice-to-have**
- Summary written by a real AI model
- Filters by person or source
- Undo for actions
- "What changed since I last looked"
- Real connections to the four tools
