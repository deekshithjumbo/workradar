(function () {
  const app = document.getElementById("app");
  const KEY = "workradar-changes-v5";
  const SOURCES = ["Slack", "Jira", "GitHub", "Email"];
  const STATUS = { "new": "New", "in progress": "In progress", blocked: "Blocked", done: "Done", snoozed: "Snoozed" };
  const filters = { source: "All", person: "All", priority: "All", status: "All", due: "All" };
  const dismissed = {};
  let feedWords = "", activityType = "All", week = "this", asked = false;
  const query = { words: "", person: "All", source: "All" };

  // ---------- What the manager clicked, kept in this browser ----------
  let changes = {};
  try { changes = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { changes = {}; }

  function save(id, change) {
    changes[id] = Object.assign({}, changes[id], change);
    try { localStorage.setItem(KEY, JSON.stringify(changes)); }
    catch (e) { toast("This browser could not save that. It will be forgotten on reload."); }
  }

  // Pretend data plus the manager's clicks. A finished snooze brings the item back.
  function items() {
    return window.WORKRADAR_DATA.items.map(function (original) {
      const item = Object.assign({}, original, changes[original.id]);
      if (item.status === "snoozed") {
        if (!item.snoozedUntil) item.snoozedUntil = inDays(3);
        if (new Date(item.snoozedUntil) <= new Date()) item.status = item.before || "new";
      }
      return item;
    });
  }

  // ---------- Small helpers ----------
  function esc(text) {
    return String(text).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; });
  }
  function inDays(days) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    d.setHours(9, 0, 0, 0);
    return d;
  }
  function startOfToday() { return new Date().setHours(0, 0, 0, 0); }
  function ago(time) {
    const mins = Math.max(0, Math.round((Date.now() - new Date(time)) / 60000));
    if (mins < 60) return mins + "m ago";
    if (mins < 1440) return Math.floor(mins / 60) + "h ago";
    return Math.floor(mins / 1440) + "d ago";
  }
  function plural(n, word) { return n + " " + word + (n === 1 ? "" : "s"); }
  function names(list) {
    return list.length < 2 ? list.join("") : list.slice(0, -1).join(", ") + " and " + list[list.length - 1];
  }
  function toast(message) {
    const box = document.getElementById("toast");
    box.textContent = message;
    box.className = "show";
    clearTimeout(toast.timer);
    toast.timer = setTimeout(function () { box.className = ""; }, 2500);
  }

  const isOpen = function (i) { return i.status !== "done" && i.status !== "snoozed"; };
  const isUrgent = function (i) { return isOpen(i) && i.priority === "urgent"; };
  // Snoozing a blocked item does not unblock the person
  const isBlocked = function (i) { return i.status === "blocked" || (i.status === "snoozed" && i.before === "blocked"); };

  const dueSoon = function (i) { return isOpen(i) && !!i.due && new Date(i.due) - Date.now() <= 24 * 3600000; };

  // Order: blocked, due within 24 hours, urgent, high, normal, low, then snoozed, then done.
  function rank(i) {
    if (i.status === "done") return 7;
    if (i.status === "snoozed") return 6;
    if (isBlocked(i)) return 0;
    if (dueSoon(i)) return 0.5;
    return { urgent: 1, high: 2, normal: 3, low: 4 }[i.priority];
  }
  function sorted(list) {
    return list.slice().sort(function (a, b) {
      return rank(a) - rank(b) || (dueSoon(a) && dueSoon(b) ? new Date(a.due) - new Date(b.due) : 0) || new Date(b.time) - new Date(a.time);
    });
  }

  // ---------- Building blocks ----------
  function timer(i) {
    if (!isBlocked(i) || !i.blockedSince) return "";
    const hours = (Date.now() - new Date(i.blockedSince)) / 3600000;
    const level = hours >= 48 ? 3 : hours >= 24 ? 2 : 1;
    const text = hours >= 24 ? plural(Math.floor(hours / 24), "day") : plural(Math.floor(hours), "hour");
    return '<span class="pill wait' + level + '">Stuck ' + text + "</span>";
  }
  function pills(i) {
    let out = "";
    if (isUrgent(i)) out += '<span class="pill urgent">Urgent</span>';
    if (isBlocked(i)) out += '<span class="pill blocked">Blocked</span>';
    if (!isUrgent(i) && i.status !== "blocked") out += '<span class="pill ' + i.status.split(" ")[0] + '">' + STATUS[i.status] + "</span>";
    return out + countdown(i) + timer(i);
  }

  // ---------- Deadline countdown ----------
  function dueText(due) {
    const gap = new Date(due) - Date.now();
    const mins = Math.abs(gap) / 60000;
    // Time left rounds up, time overdue rounds down
    const round = gap >= 0 ? Math.ceil : Math.floor;
    const amount = mins < 60 ? plural(Math.max(1, round(mins)), "minute") :
      mins < 1440 ? plural(round(mins / 60), "hour") : plural(round(mins / 1440), "day");
    return gap >= 0 ? "Due in " + amount : "Overdue by " + amount;
  }
  function dueColour(due) {
    const gap = new Date(due) - Date.now();
    return gap < 0 ? "red" : gap <= 24 * 3600000 ? "amber" : "green";
  }
  function countdown(i) {
    if (!i.due || i.status === "done") return "";
    return '<span class="pill due ' + dueColour(i.due) + '" data-due="' + new Date(i.due).toISOString() + '">' + dueText(i.due) + "</span>";
  }
  // Update just the countdowns each minute, so nothing you are typing is lost
  setInterval(function () {
    document.querySelectorAll("[data-updated]").forEach(function (note) { note.textContent = updatedText(Number(note.dataset.updated)); });
    document.querySelectorAll("[data-due]").forEach(function (pill) {
      pill.textContent = dueText(pill.dataset.due);
      pill.className = "pill due " + dueColour(pill.dataset.due);
    });
  }, 60000);

  function row(i, line) {
    return '<a class="row" href="#/item/' + i.id + '">' +
      '<span class="src" title="' + i.source + '" aria-label="' + i.source + '">' + i.source[0] + "</span>" +
      '<span class="text"><strong>' + esc(i.title) + '</strong><span class="muted">' +
      esc(line || i.owner + " · " + i.source + " · " + ago(i.time)) + "</span></span>" +
      '<span class="tags">' + pills(i) + "</span></a>";
  }
  function box(title, linkText, link, body) {
    return '<section class="card"><div class="head"><h2>' + title + "</h2>" +
      (link ? '<a class="more" href="' + link + '">' + linkText + " →</a>" : "") + "</div>" + body + "</section>";
  }
  function nothing(text) { return '<p class="muted">' + text + "</p>"; }
  function state(title, text, button) {
    return '<section class="card state"><h1>' + title + '</h1><p class="muted">' + text + "</p>" + button + "</section>";
  }
  function errorScreen() {
    return state("Couldn't load data", "We couldn't read the work items. Check that the files are all there, then try again.",
      '<button class="btn primary" data-do="reload">Try again</button>');
  }
  function emptyScreen() {
    return state("All caught up", "No urgent items or blockers for your team right now.",
      '<a class="btn primary" href="#/feed">View all items</a>');
  }

  function clearFilters() {
    Object.keys(filters).forEach(function (k) { filters[k] = "All"; });
    feedWords = "";
    const box = document.getElementById("quickwords");
    if (box) box.value = "";
  }
  const isOverdue = function (i) { return isOpen(i) && !!i.due && new Date(i.due) < new Date(); };

  // ---------- Screens ----------
  // ---------- AI (Gemini, through api/ai.js) with an offline fallback ----------
  const aiSaved = {};
  function aiChanges(all) {
    return all.filter(function (i) { return changes[i.id]; }).map(function (i) {
      return { id: i.id, status: i.status, owner: i.owner, blocked: isBlocked(i) };
    });
  }
  function offlineSummary(all) {
    const urgent = sorted(all.filter(isUrgent)), blocked = sorted(all.filter(isBlocked));
    const first = blocked[0] || urgent[0];
    return { text: (blocked.length ? names(blocked.map(function (i) { return i.owner + " (" + i.waitingOn.toLowerCase().replace("api", "API") + ")"; })) + (blocked.length === 1 ? " is" : " are") + " blocked. " : "Nobody is blocked. ") +
      plural(urgent.length, "urgent item") + (urgent.length === 1 ? " is" : " are") + " open. " + (first ? "Start with “" + first.title + "”." : "Nothing needs you right now.") };
  }
  // Without AI: overdue or stuck near a deadline is High, due within a day is Medium, later is Low
  function offlineRisk(all) {
    const order = { High: 0, Medium: 1, Low: 2 };
    return { risks: all.filter(function (i) { return isBlocked(i) || (isOpen(i) && i.due); }).map(function (i) {
      if (isBlocked(i)) return { id: i.id, level: "High", reason: "Blocked, waiting on " + i.waitingOn.toLowerCase().replace("api", "API") + "." };
      if (isOverdue(i)) return { id: i.id, level: "High", reason: "The deadline has already passed." };
      if (dueSoon(i)) return { id: i.id, level: "Medium", reason: "Due within 24 hours and " + (i.status === "new" ? "not started." : "still open.") };
      return { id: i.id, level: "Low", reason: "The deadline is more than a day away." };
    }).sort(function (a, b) { return order[a.level] - order[b.level]; }).slice(0, 6) };
  }
  function usable(type, data) {
    return !!data && (type === "summary" ? typeof data.text === "string" && !!data.text : Array.isArray(data.risks));
  }
  // The last AI answer is kept in this browser, so it can be shown at once next time
  const AI_KEY = "workradar-ai";
  function remembered() {
    try { return JSON.parse(localStorage.getItem(AI_KEY)) || {}; } catch (e) { return {}; }
  }
  function updatedText(at) {
    return Date.now() - at < 60000 ? "Updated just now" : "Updated " + ago(at).replace("m ago", " min ago");
  }
  // Returns what we have now, and quietly asks the AI for a newer answer when needed
  function ai(type, all, again) {
    let entry = aiSaved[type];
    if (!entry) {
      const old = remembered()[type];
      entry = aiSaved[type] = old && usable(type, old.data) && old.at ? { data: old.data, at: old.at } : {};
    }
    const sent = aiChanges(all);
    const key = JSON.stringify(sent);
    // Ask on the first visit, after something changed, after a minute, or on Regenerate
    if (entry.loading || (!again && entry.askedFor === key && Date.now() - entry.askedAt < 60000)) return entry;
    entry.loading = true;
    entry.askedFor = key;
    entry.askedAt = Date.now();
    const stop = new AbortController();
    const timer = setTimeout(function () { stop.abort(); }, 45000);
    Promise.resolve().then(function () {
      return fetch("api/ai", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: type, changes: sent }), signal: stop.signal });
    }).then(function (reply) {
      if (!reply.ok) throw new Error("AI unavailable");
      return reply.json();
    }).then(function (data) {
      if (!usable(type, data)) throw new Error("AI answer not understood");
      entry.data = data;
      entry.at = Date.now();
      entry.failed = false;
      try {
        const all = remembered();
        all[type] = { data: data, at: entry.at };
        localStorage.setItem(AI_KEY, JSON.stringify(all));
      } catch (e) {}
    }).catch(function () {
      entry.failed = true;
    }).then(function () {
      clearTimeout(timer);
      entry.loading = false;
      const box = document.getElementById("ai-" + type);
      if (box) box.outerHTML = aiCard(type, items());
    });
    return entry;
  }
  function aiCard(type, all) {
    const entry = ai(type, all);
    const offline = !entry.data && entry.failed && !entry.loading;
    const data = entry.data || (offline ? (type === "summary" ? offlineSummary(all) : offlineRisk(all)) : null);
    // The shimmer only shows when there is nothing at all to show yet
    let body = '<div class="shimmer" role="status" aria-label="The AI is writing"><i></i><i></i><i></i></div>';
    if (data && type === "summary") body = '<p class="ai-text">' + esc(data.text) + "</p>";
    if (data && type === "risk") {
      body = data.risks.map(function (r) {
        const item = all.find(function (i) { return i.id === r.id && i.status !== "done"; });
        const level = ["High", "Medium", "Low"].indexOf(r.level) > -1 ? r.level : "Low";
        return item ? '<a class="risk ' + level.toLowerCase() + '" href="#/item/' + item.id + '"><span class="pill">' + level + '</span><span class="text"><strong>' + esc(item.title) +
          '</strong><span class="muted">' + esc(item.owner) + " · " + esc(r.reason) + "</span></span></a>" : "";
      }).join("") || nothing("No tasks look at risk.");
    }
    let label = "", when = "";
    if (offline) label = '<span class="pill snoozed">Offline · simple rules, not AI</span>';
    else if (entry.data) {
      label = '<span class="pill">Written by Gemini AI</span>';
      when = '<span class="muted"><span data-updated="' + entry.at + '">' + updatedText(entry.at) + "</span>" +
        (entry.loading ? " · refreshing…" : entry.failed ? " · could not refresh" : "") + "</span>";
    }
    return '<section class="card ai" id="ai-' + type + '"><div class="head"><h2>' + (type === "summary" ? "✨ AI summary" : "Risk Radar") + "</h2>" + label + "</div>" + body +
      '<p class="clear actions-row"><button class="btn" data-do="regenerate" data-value="' + type + '"' + (entry.loading ? " disabled" : "") + ">Regenerate</button>" + when + "</p></section>";
  }

  function dashboard(all) {
    const urgent = sorted(all.filter(isUrgent));
    const blocked = sorted(all.filter(isBlocked));
    const top = sorted(all.filter(function (i) { return isOpen(i) && i.status !== "blocked" && i.priority === "high"; })).slice(0, 3);
    // Only real events from today: finished, snoozed or newly blocked. Newest first.
    const happened = all.map(function (i) {
      const at = i.status === "done" ? i.doneAt || i.time : i.status === "snoozed" ? i.snoozedAt : i.status === "blocked" ? i.blockedSince : null;
      return { item: i, at: new Date(at || 0) };
    }).filter(function (e) { return e.at >= startOfToday(); })
      .sort(function (a, b) { return b.at - a.at; });
    const openCount = all.filter(function (i) { return isOpen(i) || isBlocked(i); }).length;
    const date = new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

    // The four big numbers
    const numbers = [
      ["Urgent", urgent.length, "urgent", "!"], ["Blocked", blocked.length, "blocked", "⊘"],
      ["Done today", all.filter(function (i) { return i.status === "done" && new Date(i.doneAt || i.time) >= startOfToday(); }).length, "done", "✓"],
      ["Snoozed", all.filter(function (i) { return i.status === "snoozed"; }).length, "snoozed", '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M21 14.5A9 9 0 0 1 9.5 3a9 9 0 1 0 11.5 11.5z"/></svg>']
    ].map(function (n) {
      return '<div class="stat ' + n[2] + '"><i aria-hidden="true">' + n[3] + "</i><b>" + n[1] + "</b><span>" + n[0] + "</span></div>";
    }).join("");

    return '<section class="hello"><h1>Good morning, Team Lead 👋</h1><p>' + date + '</p><p class="muted">' +
      window.WORKRADAR_DATA.team.length + " people · " + openCount + " open · " + blocked.length + " blocked</p></section>" +
      aiCard("summary", all) +
      '<div class="stats">' + numbers + "</div>" +
      (urgent.length + blocked.length ? "" : emptyScreen()) +
      '<div class="grid"><div class="col">' +
      box("Needs attention now", plural(urgent.length, "item"), "#/feed/urgent",
        urgent.map(function (i) { return row(i); }).join("") || nothing("Nothing urgent.")) +
      box("Who is blocked", "See all", "#/feed/blocked",
        blocked.map(function (i) { return row(i, i.owner + " is waiting on " + i.waitingOn.toLowerCase().replace("api", "API")); }).join("") || nothing("Nobody is blocked.")) +
      '</div><div class="col">' +
      box("Top work today", "See all", "#/feed", top.map(function (i) { return row(i); }).join("") || nothing("No high priority work open.")) +
      box("What happened today", "See all", "#/activity", happened.map(function (e) { return row(e.item, e.item.owner + " · " + e.item.source + " · " + ago(e.at)); }).join("") || nothing("Nothing yet today.")) +
      "</div></div>";
  }

  // ---------- Priority Feed ----------
  const PRIORITIES = ["All", "Urgent", "High", "Normal", "Low"];
  const STATUSES = ["All", "Blocked", "New", "In progress", "Done", "Snoozed"];
  function filterList() {
    return [["source", "Source", ["All"].concat(SOURCES)], ["person", "Person", ["All"].concat(people())],
      ["priority", "Priority", PRIORITIES], ["status", "Status", STATUSES], ["due", "Due", ["All", "Overdue"]]];
  }
  function chips(f) {
    return '<div class="group"><span class="muted">' + f[1] + ":</span>" + f[2].map(function (o) {
      return '<button class="chip' + (filters[f[0]] === o ? " on" : "") + '" data-do="filter" data-kind="' + f[0] + '" data-value="' + o + '">' + o + "</button>";
    }).join("") + "</div>";
  }
  // On phones the filter chips are swapped for small dropdowns
  function dropdown(f) {
    return "<label>" + f[1] + '<select data-filter="' + f[0] + '">' + options(f[2], filters[f[0]]) + "</select></label>";
  }
  function matches(i, words) {
    const text = [i.title, i.description, i.owner, i.from, i.source, i.waitingOn || ""].join(" ").toLowerCase();
    return words.toLowerCase().split(/\s+/).filter(Boolean).every(function (w) { return text.includes(w); });
  }
  function feed(all) {
    const list = sorted(all.filter(function (i) {
      if (!matches(i, feedWords)) return false;
      if (filters.source !== "All" && i.source !== filters.source) return false;
      if (filters.person !== "All" && i.owner !== filters.person) return false;
      if (filters.priority !== "All" && i.priority !== filters.priority.toLowerCase()) return false;
      if (filters.due === "Overdue" && !isOverdue(i)) return false;
      if (filters.status === "All") return isBlocked(i) || isOpen(i);
      if (filters.status === "Blocked") return isBlocked(i);
      return STATUS[i.status] === filters.status;
    }));
    return '<div class="narrow"><div class="head"><div><h1>Priority Feed</h1><p class="muted">Blocked people first, then deadlines in the next 24 hours, then by urgency. The search bar above filters this list too.</p></div>' +
      '<span class="pill">' + plural(list.length, filters.status === "All" ? "open item" : "item") + "</span></div>" +
      '<div class="card filters">' + filterList().map(chips).join("") + "</div>" +
      '<div class="drops">' + filterList().map(dropdown).join("") + "</div>" +
      '<p class="clear"><button class="link" data-do="clear">Clear all</button>' + (feedWords ? ' <span class="muted">Searching “' + esc(feedWords) + "”</span>" : "") + "</p>" +
      (list.map(function (i) { return row(i); }).join("") ||
        state("Nothing here", "No items match these filters.", '<button class="btn primary" data-do="clear">Clear all</button>')) + "</div>";
  }

  // ---------- Team ----------
  function avatar(name) {
    const n = people().indexOf(name);
    return '<span class="avatar a' + (n < 0 ? 0 : n % 4) + '" aria-hidden="true">' + esc(name[0]) + "</span>";
  }
  // Workload % compares a person's open items with the team average (100% = average)
  function workload(all) {
    const load = window.WORKRADAR_DATA.team.map(function (p) {
      return { name: p.name, role: p.role, open: all.filter(function (i) { return i.owner === p.name && (isOpen(i) || isBlocked(i)); }).length };
    });
    const average = load.reduce(function (sum, p) { return sum + p.open; }, 0) / load.length;
    load.forEach(function (p) {
      p.percent = average ? Math.round(p.open / average * 100) : 0;
      p.label = p.open >= average + 2 ? "Overloaded" : p.open <= average - 1 ? "Free" : "Balanced";
    });
    return load.sort(function (a, b) { return b.open - a.open; });
  }
  function bars(list) {
    const most = Math.max(1, Math.max.apply(null, list.map(function (p) { return p.value; })));
    return list.map(function (p) {
      return '<div class="bar"><span>' + esc(p.name) + '</span><span class="track"><i style="width:' + (p.value / most * 100) + '%"></i></span><span class="muted">' + p.text + "</span></div>";
    }).join("");
  }
  // A small, ordinary task from the busiest person, offered to the person with the least work
  function suggestion(all) {
    const load = workload(all);
    const busy = load.filter(function (p) { return p.label === "Overloaded"; })[0];
    const free = load.filter(function (p) { return p.label === "Free"; }).pop();
    if (!busy || !free) return null;
    const weight = { low: 0, normal: 1, high: 2 };
    const task = all.filter(function (i) {
      return i.owner === busy.name && isOpen(i) && !isBlocked(i) && i.priority !== "urgent" && !dismissed[i.id];
    }).sort(function (a, b) { return weight[a.priority] - weight[b.priority] || new Date(a.time) - new Date(b.time); })[0];
    return task ? { task: task, from: busy.name, to: free.name } : null;
  }
  function team(all) {
    const load = workload(all);
    const heavy = load.filter(function (p) { return p.label === "Overloaded"; }).map(function (p) { return p.name; });
    let advice = "";
    if (asked) {
      const s = suggestion(all);
      advice = s ? '<div class="advice" data-id="' + s.task.id + '"><p>Move <strong>“' + esc(s.task.title) + '”</strong> from ' + esc(s.from) + " to " + esc(s.to) +
        '?</p><div class="split"><button class="btn primary" data-do="accept" data-value="' + esc(s.to) + '">Accept</button><button class="btn" data-do="dismiss">Dismiss</button></div></div>' :
        '<p class="waiting">No reassignment to suggest right now.</p>';
    }
    return '<div class="head"><h1>Team</h1><button class="btn primary" data-do="suggest">Suggest reassignment</button></div>' + advice +
      box("Who is overloaded", "", "", nothing("Bar shows all open items.") +
        bars(load.map(function (p) { return { name: p.name, value: p.open, text: p.open + " open" }; })) +
        (heavy.length ? '<p class="waiting">⚠ ' + esc(names(heavy)) + (heavy.length === 1 ? " has" : " have") + " clearly more work than the rest.</p>" : "")) +
      '<div class="people">' + load.map(function (p) {
        return '<section class="card person">' + avatar(p.name) + "<h2>" + esc(p.name) + '</h2><p class="muted">' + esc(p.role) + "</p><b>" + p.percent +
          '%</b><p class="muted">workload · ' + p.open + ' open</p><span class="pill ' + p.label.toLowerCase() + '">' + p.label + "</span></section>";
      }).join("") + "</div>";
  }

  // ---------- Activity ----------
  function events(all) {
    const list = [];
    all.forEach(function (i) {
      const add = function (type, at, who, text) { if (at) list.push({ type: type, at: new Date(at), who: who, text: text, item: i }); };
      if (i.status === "done") add("Done", i.doneAt || i.time, i.owner, i.owner + " finished");
      add("Assigned", i.assignedAt, i.assignedTo, "Assigned to " + i.assignedTo);
      add("Snoozed", i.snoozedAt || (i.status === "snoozed" ? i.time : null), i.owner, "Snoozed for " + i.owner);
      add("Blocked", i.blockedSince, i.owner, i.owner + " got blocked on");
      add("Nudged", i.nudgedAt, i.nudged, "Nudge to " + i.nudged);
    });
    return list.sort(function (a, b) { return b.at - a.at; });
  }
  function activity(all) {
    const list = events(all).filter(function (e) { return activityType === "All" || e.type === activityType; });
    return '<div class="narrow"><h1>Activity</h1><div class="group tabs">' + ["All", "Done", "Assigned", "Blocked"].map(function (t) {
      return '<button class="chip' + (activityType === t ? " on" : "") + '" data-do="activity" data-value="' + t + '">' + t + "</button>";
    }).join("") + "</div>" + (list.map(function (e) {
      return '<a class="event" data-type="' + e.type + '" href="#/item/' + e.item.id + '">' + avatar(e.who) + '<span class="text"><span class="muted">' + esc(e.text) +
        "</span><strong>" + esc(e.item.title) + '</strong></span><span class="muted">' + ago(e.at) + "</span></a>";
    }).join("") || state("Nothing yet", "No activity of this kind.", "")) + "</div>";
  }

  // ---------- Reports ----------
  function report(all) {
    const thisMonday = new Date(startOfToday());
    thisMonday.setDate(thisMonday.getDate() - (thisMonday.getDay() + 6) % 7);
    const from = new Date(thisMonday);
    if (week === "last") from.setDate(from.getDate() - 7);
    const to = new Date(from);
    to.setDate(to.getDate() + 7);
    const inWeek = function (at) { return !!at && new Date(at) >= from && new Date(at) < to; };
    const done = all.filter(function (i) { return i.status === "done" && inWeek(i.doneAt || i.time); });
    const day = function (d) { return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" }); };
    return {
      range: day(from) + " to " + day(new Date(to - 1)),
      totals: [["Done", done.length], ["Assigned", all.filter(function (i) { return inWeek(i.assignedAt); }).length],
        ["Blocked", all.filter(function (i) { return inWeek(i.blockedSince); }).length],
        ["Overdue", all.filter(function (i) { return i.status !== "done" && inWeek(i.due) && new Date(i.due) < new Date(); }).length]],
      // This week counts open work plus finished work; last week only what was finished
      people: people().map(function (name) {
        const finished = done.filter(function (i) { return i.owner === name; }).length;
        const open = week === "this" ? all.filter(function (i) { return i.owner === name && (isOpen(i) || isBlocked(i)); }).length : 0;
        return { name: name, value: finished + open, text: week === "this" ? finished + " done · " + open + " open" : finished + " done" };
      })
    };
  }
  function reportText(r) {
    return "WorkRadar weekly report, " + r.range + "\n\n" + r.totals.map(function (t) { return t[0] + ": " + t[1]; }).join("\n") +
      "\n\nWorkload\n" + r.people.map(function (p) { return "- " + p.name + ": " + p.text; }).join("\n");
  }
  function reports(all) {
    const r = report(all);
    return '<div class="narrow"><div class="head"><div><h1>Reports</h1><p class="muted">' + r.range + '</p></div><select id="week" aria-label="Week">' +
      [["this", "This week"], ["last", "Last week"]].map(function (o) { return '<option value="' + o[0] + '"' + (week === o[0] ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") +
      '</select></div><div class="stats">' + r.totals.map(function (t) { return '<div class="stat"><b>' + t[1] + "</b><span>" + t[0] + "</span></div>"; }).join("") + "</div>" +
      box("Workload per person", "", "", bars(r.people)) + '<p class="clear"><button class="btn primary" data-do="report">Copy weekly report</button></p></div>';
  }

  // Copies text without needing a box on screen
  function copyText(text) {
    const field = document.createElement("textarea");
    field.value = text;
    document.body.appendChild(field);
    field.select();
    const ok = document.execCommand("copy");
    field.remove();
    toast(ok ? "Copied" : "This browser blocked copying");
  }

  function options(list, chosen, allText) {
    return (allText ? '<option value="All">' + allText + "</option>" : "") +
      list.map(function (o) { return "<option" + (o === chosen ? " selected" : "") + ">" + esc(o) + "</option>"; }).join("");
  }
  function people() { return window.WORKRADAR_DATA.team.map(function (p) { return p.name; }); }

  function results() {
    const words = query.words.toLowerCase().split(/\s+/).filter(Boolean);
    const list = sorted(items().filter(function (i) {
      const text = [i.title, i.description, i.owner, i.from, i.source, i.waitingOn || ""].join(" ").toLowerCase();
      return words.every(function (w) { return text.includes(w); }) &&
        (query.person === "All" || i.owner === query.person) &&
        (query.source === "All" || i.source === query.source);
    }));
    document.getElementById("results").innerHTML = '<p class="muted">' + plural(list.length, "result") + "</p>" +
      (list.map(function (i) { return row(i); }).join("") ||
        state("No matches", "Try fewer words, or choose Everyone and All sources.", ""));
  }
  function search() {
    return '<div class="narrow"><h1>Search</h1><div class="searchbar">' +
      '<input type="search" id="words" aria-label="Search words" placeholder="Search words, people or sources" value="' + esc(query.words) + '">' +
      '<select id="person" aria-label="Person">' + options(people(), query.person, "Everyone") + "</select>" +
      '<select id="source" aria-label="Source">' + options(SOURCES, query.source, "All sources") + "</select></div>" +
      '<div id="results"></div></div>';
  }

  function detail(all, id) {
    const i = all.find(function (x) { return x.id === id; });
    if (!i) return state("Item not found", "It may have been removed.", '<a class="btn primary" href="#/">Back to Dashboard</a>');
    const open = isOpen(i);
    const snoozedNote = i.status === "snoozed" ? '<p class="muted">Snoozed until ' +
      new Date(i.snoozedUntil).toLocaleString("en-IN", { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }) + "</p>" : "";
    return '<p style="margin-bottom:16px"><a class="btn" href="#/">← Back to Dashboard</a></p><div class="grid">' +
      '<section class="card"><div class="head"><span class="muted">' + i.source + '</span><span class="tags">' + pills(i) + "</span></div>" +
      "<h1>" + esc(i.title) + '</h1><p style="margin-top:12px">' + esc(i.description) + "</p>" +
      (isBlocked(i) ? '<p class="waiting"><strong>Waiting on:</strong> ' + esc(i.waitingOn) + "</p>" : "") +
      '<dl class="facts"><dt>From</dt><dd>' + esc(i.from) + "</dd><dt>Owner</dt><dd>" + esc(i.owner) +
      "</dd><dt>Priority</dt><dd>" + i.priority + "</dd><dt>Status</dt><dd>" + STATUS[i.status] + "</dd><dt>Updated</dt><dd>" + ago(i.time) + "</dd></dl></section>" +
      '<section class="card" data-id="' + i.id + '"><h2>Manager actions</h2><div class="stack">' +
      '<label class="muted" for="owner">Assign owner</label><div class="split"><select id="owner">' + options(people(), i.owner) +
      '</select><button class="btn" style="flex:none" data-do="assign">Assign</button></div>' +
      '<button class="btn primary" data-do="done"' + (i.status === "done" ? " disabled" : "") + ">Mark Done</button>" + snoozedNote +
      '<span class="muted">Snooze</span><div class="split">' +
      [["hour", "1 hour"], ["tomorrow", "Tomorrow"], ["week", "Next week"]].map(function (o) {
        return '<button class="btn" data-do="snooze" data-value="' + o[0] + '"' + (i.status === "done" ? " disabled" : "") + ">" + o[1] + "</button>";
      }).join("") + "</div>" +
      (isBlocked(i) ? '<button class="btn" data-do="nudge">' + (i.nudged === i.owner ? "Nudge sent to " : "Nudge ") + esc(i.owner) + '</button><div id="draft"></div>' : "") +
      "</div></section></div>";
  }

  // ---------- Which screen to show ----------
  function render() {
    const parts = location.hash.replace(/^#\/?/, "").split("/");
    const page = parts[0] || "home";
    document.querySelectorAll("[data-nav]").forEach(function (a) { a.classList.toggle("on", a.dataset.nav === page); });
    try {
      const all = items();
      if (page === "feed") {
        // Shortcuts from the Dashboard open the feed already filtered
        if (parts[1]) {
          clearFilters();
          if (parts[1] === "urgent") filters.priority = "Urgent";
          if (parts[1] === "blocked") filters.status = "Blocked";
        }
        app.innerHTML = feed(all);
      } else if (page === "search") { app.innerHTML = search(); results(); }
      else if (page === "item") app.innerHTML = detail(all, Number(parts[1]));
      else if (page === "team") app.innerHTML = team(all);
      else if (page === "activity") app.innerHTML = activity(all);
      else if (page === "reports") app.innerHTML = reports(all);
      else if (page === "insights") app.innerHTML = '<div class="narrow"><div class="head"><div><h1>AI Insights</h1><p class="muted">Tasks likely to miss their deadline.</p></div></div>' + aiCard("risk", all) + "</div>";
      else if (page === "empty") app.innerHTML = emptyScreen();
      else if (page === "error") app.innerHTML = errorScreen();
      else app.innerHTML = all.length ? dashboard(all) : emptyScreen();
    } catch (e) {
      console.error(e);
      app.innerHTML = errorScreen();
    }
  }

  // ---------- Clicks and typing ----------
  document.addEventListener("click", function (event) {
    if (event.target.id === "reset") {
      try { localStorage.removeItem(KEY); } catch (e) {}
      changes = {};
      Object.keys(dismissed).forEach(function (k) { delete dismissed[k]; });
      asked = false;
      clearFilters();
      render();
      return toast("Demo reset");
    }
    const button = event.target.closest("[data-do]");
    if (!button) return;
    const what = button.dataset.do;
    if (what === "reload") return location.reload();
    if (what === "filter") {
      filters[button.dataset.kind] = button.dataset.value;
      // Drop a "/urgent" or "/blocked" shortcut so it does not override the new choice
      history.replaceState(null, "", "#/feed");
      return render();
    }
    if (what === "clear") {
      clearFilters();
      history.replaceState(null, "", "#/feed");
      return render();
    }

    if (what === "copy") {
      const field = document.getElementById("message");
      field.select();
      const ok = document.execCommand("copy");
      return toast(ok ? "Copied" : "Press Ctrl and C to copy");
    }

    if (what === "regenerate") {
      const type = button.dataset.value;
      ai(type, items(), true);
      document.getElementById("ai-" + type).outerHTML = aiCard(type, items());
      return;
    }
    if (what === "suggest") { asked = true; return render(); }
    if (what === "activity") { activityType = button.dataset.value; return render(); }
    if (what === "report") return copyText(reportText(report(items())));

    const id = Number(button.closest("[data-id]").dataset.id);
    const item = items().find(function (i) { return i.id === id; });

    if (what === "assign") {
      const owner = document.getElementById("owner").value;
      save(id, { owner: owner, assignedTo: owner, assignedAt: new Date().toISOString() });
      toast("Assigned to " + owner);
    } else if (what === "accept") {
      const to = button.dataset.value;
      save(id, { owner: to, assignedTo: to, assignedAt: new Date().toISOString() });
      asked = false;
      toast("Moved to " + to);
    } else if (what === "dismiss") {
      dismissed[id] = true;

    } else if (what === "done") {
      save(id, { status: "done", doneAt: new Date().toISOString() });
      toast("Marked done");
    } else if (what === "snooze") {
      const choice = button.dataset.value;
      const until = choice === "hour" ? new Date(Date.now() + 3600000) : inDays(choice === "tomorrow" ? 1 : 7);
      save(id, { status: "snoozed", snoozedAt: new Date().toISOString(), snoozedUntil: until.toISOString(), before: item.status === "snoozed" ? item.before : item.status });
      toast("Snoozed");
    } else if (what === "nudge") {
      const message = "Hi " + item.owner + ", I see “" + item.title + "” is waiting on " +
        item.waitingOn.toLowerCase().replace("api", "API") + ". What do you need from me to get you moving? Happy to help today.";
      save(id, { nudged: item.owner, nudgedAt: new Date().toISOString() });
      button.textContent = "Nudge sent to " + item.owner;
      document.getElementById("draft").innerHTML = '<div class="stack"><textarea id="message" aria-label="Draft message">' + esc(message) +
        '</textarea><button class="btn primary" data-do="copy">Copy message</button><p class="muted">Paste it into Slack yourself. WorkRadar sends nothing.</p></div>';
      return;
    }
    render();
  });

  document.addEventListener("submit", function (event) {
    if (event.target.id !== "quick") return;
    event.preventDefault();
    if (location.hash.indexOf("#/feed") === 0) return;
    query.words = document.getElementById("quickwords").value;
    query.person = query.source = "All";
    document.getElementById("quickwords").value = "";
    if (location.hash === "#/search") render();
    else location.hash = "#/search";
  });

  document.addEventListener("change", function (event) {
    if (event.target.id === "week") { week = event.target.value; return render(); }
    const kind = event.target.dataset.filter;
    if (!kind) return;
    filters[kind] = event.target.value;
    history.replaceState(null, "", "#/feed");
    render();
  });

  // ☰ folds the sidebar away on laptops, and the browser remembers it
  const toggle = document.getElementById("toggle");
  function fold(folded) {
    document.body.classList.toggle("folded", folded);
    toggle.setAttribute("aria-expanded", String(!folded));
    try { localStorage.setItem("workradar-folded", folded ? "1" : ""); } catch (e) {}
  }
  toggle.addEventListener("click", function () { fold(!document.body.classList.contains("folded")); });
  try { if (localStorage.getItem("workradar-folded")) fold(true); } catch (e) {}

  document.addEventListener("input", function (event) {
    if (event.target.id === "quickwords" && location.hash.indexOf("#/feed") === 0) {
      feedWords = event.target.value;
      history.replaceState(null, "", "#/feed");
      return render();
    }
    if (["words", "person", "source"].indexOf(event.target.id) === -1) return;
    query[event.target.id] = event.target.value;
    results();
  });

  // ---------- Live suggestions under the top search box ----------
  const searchBox = document.getElementById("quickwords");
  const suggestBox = document.getElementById("suggest");
  let picked = -1;

  // Tags are the labels shown on an item: source, priority, status and overdue
  function tags(i) {
    return [i.source, i.priority, STATUS[i.status], isBlocked(i) ? "Blocked" : "", isOverdue(i) ? "Overdue" : ""].join(" ");
  }
  function marked(text, words) {
    const pattern = new RegExp("(" + words.map(function (w) { return w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }).join("|") + ")", "gi");
    return String(text).split(pattern).map(function (part, n) { return n % 2 ? "<mark>" + esc(part) + "</mark>" : esc(part); }).join("");
  }
  function closeSuggestions() {
    suggestBox.hidden = true;
    picked = -1;
    searchBox.setAttribute("aria-expanded", "false");
    searchBox.removeAttribute("aria-activedescendant");
  }
  function suggest() {
    const typed = searchBox.value.trim().toLowerCase();
    if (typed.length < 2) return closeSuggestions();
    const words = typed.split(/\s+/).sort(function (a, b) { return b.length - a.length; });
    const has = function (text) { return words.every(function (w) { return text.toLowerCase().includes(w); }); };
    const found = sorted(items().filter(function (i) { return has(i.title + " " + i.owner + " " + tags(i)); }))
      .sort(function (a, b) { return has(b.title) - has(a.title); }).slice(0, 5);
    suggestBox.innerHTML = found.map(function (i, n) {
      return '<a class="option" role="option" id="option-' + n + '" tabindex="-1" aria-selected="false" href="#/item/' + i.id + '"><strong>' + marked(i.title, words) +
        '</strong><span class="muted">' + marked(i.owner, words) + " · " + marked(i.source, words) + " · " + marked(i.priority + " · " + STATUS[i.status], words) + "</span></a>";
    }).join("") || '<p class="option muted">No matches</p>';
    suggestBox.hidden = false;
    picked = -1;
    searchBox.setAttribute("aria-expanded", "true");
    searchBox.removeAttribute("aria-activedescendant");
  }
  function openSuggestion(link) {
    closeSuggestions();
    searchBox.value = "";
    searchBox.blur();
    location.hash = link.getAttribute("href");
  }
  searchBox.addEventListener("input", suggest);
  searchBox.addEventListener("focus", suggest);
  searchBox.addEventListener("keydown", function (event) {
    if (event.key === "Escape") { if (!suggestBox.hidden) event.preventDefault(); return closeSuggestions(); }
    const list = suggestBox.hidden ? [] : suggestBox.querySelectorAll("a");
    if (!list.length) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (event.key === "ArrowDown") picked = (picked + 1) % list.length;
      else picked = picked <= 0 ? list.length - 1 : picked - 1;
      list.forEach(function (link, n) { link.setAttribute("aria-selected", String(n === picked)); });
      searchBox.setAttribute("aria-activedescendant", list[picked].id);
    } else if (event.key === "Enter" && picked > -1) {
      event.preventDefault();
      openSuggestion(list[picked]);
    }
  });
  suggestBox.addEventListener("click", function (event) {
    const link = event.target.closest("a");
    if (!link) return;
    event.preventDefault();
    openSuggestion(link);
  });
  document.addEventListener("click", function (event) { if (!event.target.closest("#quick")) closeSuggestions(); });
  document.getElementById("quick").addEventListener("focusout", function (event) {
    if (event.relatedTarget && !event.relatedTarget.closest("#quick")) closeSuggestions();
  });
  document.getElementById("quick").addEventListener("submit", closeSuggestions);
  window.addEventListener("hashchange", closeSuggestions);

  // The soft entrance plays when a screen opens, not after every click
  function enter() {
    app.classList.remove("enter");
    void app.offsetWidth;
    app.classList.add("enter");
  }
  window.addEventListener("hashchange", function () {
    asked = false;
    if (location.hash.indexOf("#/feed") !== 0 && feedWords) { feedWords = ""; document.getElementById("quickwords").value = ""; }
    render();
    enter();
    window.scrollTo(0, 0);
    const tab = document.querySelector(".menu a.on");
    if (tab) tab.scrollIntoView({ block: "nearest", inline: "nearest" });
  });
  render();
  enter();
})();
