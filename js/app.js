(function () {
  const app = document.getElementById("app");
  const KEY = "workradar-changes-v4";
  const SOURCES = ["Slack", "Jira", "GitHub", "Email"];
  const STATUS = { "new": "New", "in progress": "In progress", blocked: "Blocked", done: "Done", snoozed: "Snoozed" };
  const filters = { source: "All", status: "All" };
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
    document.querySelectorAll("[data-due]").forEach(function (pill) {
      pill.textContent = dueText(pill.dataset.due);
      pill.className = "pill due " + dueColour(pill.dataset.due);
    });
  }, 60000);

  // ---------- Team health: starts at 100 and loses points for each problem ----------
  function health(all) {
    const count = function (test) { return all.filter(test).length; };
    const causes = [
      [count(isUrgent), "urgent item", 8],
      [count(isBlocked), "blocker", 10],
      [count(function (i) { return isOpen(i) && i.due && new Date(i.due) < new Date(); }), "overdue item", 5]
    ].filter(function (c) { return c[0]; })
      .sort(function (a, b) { return b[0] * b[2] - a[0] * a[2]; });
    const score = Math.max(0, 100 - causes.reduce(function (sum, c) { return sum + c[0] * c[2]; }, 0));
    const level = score >= 80 ? ["Excellent", "good"] : score >= 60 ? ["Good", "good"] : score >= 40 ? ["Needs attention", "fair"] : ["Critical", "bad"];
    const line = causes.length ? "Lowered by " + names(causes.map(function (c) { return plural(c[0], c[1]) + " (−" + c[0] * c[2] + ")"; })) + "." : "Nothing is lowering the score.";
    return '<section class="card health ' + level[1] + '">' +
      '<svg viewBox="0 0 36 36" role="img" aria-label="Team health ' + score + ' out of 100"><circle class="base" cx="18" cy="18" r="15.9"/>' +
      '<circle class="value" cx="18" cy="18" r="15.9" stroke-dasharray="' + score + ' 100"/><text x="18" y="22">' + score + "</text></svg>" +
      '<div><h2>Team health: ' + level[0] + '</h2><p class="muted">' + line + "</p></div></section>";
  }

  // ---------- Standup summary ----------
  function standupText(all) {
    const yesterday = new Date(startOfToday() - 1).toDateString();
    const list = function (title, test, extra) {
      const lines = sorted(all.filter(test)).map(function (i) { return "- " + i.title + " (" + i.owner + (extra ? extra(i) : "") + ")"; });
      return title + "\n" + (lines.join("\n") || "- Nothing");
    };
    return [
      list("Yesterday (done)", function (i) { return i.status === "done" && new Date(i.doneAt || i.time).toDateString() === yesterday; }),
      list("Today (in progress)", function (i) { return i.status === "in progress"; }),
      list("Blockers", isBlocked, function (i) { return ", waiting on " + i.waitingOn; })
    ].join("\n\n");
  }
  function standup(all) {
    return '<div class="narrow"><div class="head"><h1>Standup summary</h1><a class="btn" href="#/">← Back to Dashboard</a></div>' +
      '<section class="card"><textarea id="message" class="tall" aria-label="Standup summary">' + esc(standupText(all)) + "</textarea>" +
      '<button class="btn primary" data-do="copy">Copy</button></section></div>';
  }

  // ---------- Focus mode: only the three things that matter most ----------
  function focus(all) {
    const three = sorted(all.filter(function (i) { return isOpen(i) || isBlocked(i); })).slice(0, 3);
    return '<div class="narrow"><div class="head"><h1>Focus mode</h1><a class="btn primary" href="#/">Exit</a></div>' +
      (three.map(function (i) { return row(i); }).join("") || state("All caught up", "Nothing needs you right now.", "")) + "</div>";
  }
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

  // ---------- Summary: simple counting rules, not a live AI ----------
  function summary(all) {
    const urgent = all.filter(isUrgent);
    const blocked = all.filter(isBlocked);
    const people = Array.from(new Set(blocked.map(function (i) { return i.owner; })));
    const done = all.filter(function (i) { return i.status === "done" && new Date(i.doneAt || i.time) >= startOfToday(); }).length;
    const snoozed = all.filter(function (i) { return i.status === "snoozed"; }).length;
    const first = sorted(blocked.concat(urgent))[0];
    return {
      headline: plural(urgent.length, "urgent item") + " and " + plural(blocked.length, "blocker") + (urgent.length + blocked.length === 1 ? " needs" : " need") + " you.",
      sentences: [
        people.length ? names(people) + (people.length === 1 ? " is" : " are") + " blocked." : "Nobody is blocked.",
        plural(done, "item") + (done === 1 ? " was" : " were") + " completed today.",
        snoozed ? plural(snoozed, "item") + (snoozed === 1 ? " is" : " are") + " snoozed." : "Nothing is snoozed.",
        first ? "Start with “" + first.title + "”." : "Nothing needs you right now."
      ]
    };
  }

  // ---------- Screens ----------
  function dashboard(all) {
    const s = summary(all);
    const urgent = sorted(all.filter(isUrgent));
    const blocked = sorted(all.filter(isBlocked));
    const top = sorted(all.filter(function (i) { return isOpen(i) && i.status !== "blocked" && i.priority === "high"; })).slice(0, 3);
    // Only real events from today: finished, snoozed or newly blocked. Newest first.
    const happened = all.map(function (i) {
      const at = i.status === "done" ? i.doneAt || i.time : i.status === "snoozed" ? i.snoozedAt : i.status === "blocked" ? i.blockedSince : null;
      return { item: i, at: new Date(at || 0) };
    }).filter(function (e) { return e.at >= startOfToday(); })
      .sort(function (a, b) { return b.at - a.at; });

    const load = window.WORKRADAR_DATA.team.map(function (p) {
      const mine = all.filter(function (i) { return i.owner === p.name && (isOpen(i) || isBlocked(i)); });
      return { name: p.name, open: mine.length };
    }).sort(function (a, b) { return b.open - a.open; });
    const most = Math.max(1, load[0].open);
    const average = load.reduce(function (sum, p) { return sum + p.open; }, 0) / load.length;
    // "Clearly more than the rest" means at least 2 above the team average
    const heavy = load.filter(function (p) { return p.open >= average + 2; }).map(function (p) { return p.name; });
    const warning = heavy.length ? '<p class="waiting">⚠ ' + esc(names(heavy)) + (heavy.length === 1 ? " has" : " have") + " clearly more work than the rest.</p>" : "";
    const bars = load.map(function (p) {
      return '<div class="bar"><span>' + esc(p.name) + '</span><span class="track"><i style="width:' + (p.open / most * 100) +
        '%"></i></span><span class="muted">' + p.open + " open</span></div>";
    }).join("");

    // The four big numbers use the same counts as the summary
    const numbers = [
      ["Urgent", urgent.length, "urgent", "!"], ["Blocked", blocked.length, "blocked", "⊘"],
      ["Done today", all.filter(function (i) { return i.status === "done" && new Date(i.doneAt || i.time) >= startOfToday(); }).length, "done", "✓"],
      ["Snoozed", all.filter(function (i) { return i.status === "snoozed"; }).length, "snoozed", "☾"]
    ].map(function (n) {
      return '<div class="stat ' + n[2] + '"><i aria-hidden="true">' + n[3] + "</i><b>" + n[1] + "</b><span>" + n[0] + "</span></div>";
    }).join("");

    return '<div class="actions"><a class="btn" href="#/standup">Standup summary</a><a class="btn" href="#/focus">Focus mode</a></div>' +
      '<section class="banner"><div><h1>' + s.headline + "</h1><p>" + esc(s.sentences.join(" ")) + "</p>" +
      '<span class="label">Summary made by simple counting rules, not live AI</span></div>' +
      '<a class="btn primary" href="#/feed/triage">Triage now →</a></section>' +
      health(all) +
      '<div class="stats">' + numbers + "</div>" +
      (urgent.length + blocked.length ? "" : emptyScreen()) +
      '<div class="grid"><div class="col">' +
      box("Needs attention now", plural(urgent.length, "item"), "#/feed/urgent",
        urgent.map(function (i) { return row(i); }).join("") || nothing("Nothing urgent.")) +
      box("Who is blocked", "See all", "#/feed/blocked",
        blocked.map(function (i) { return row(i, i.owner + " is waiting on " + i.waitingOn.toLowerCase().replace("api", "API")); }).join("") || nothing("Nobody is blocked.")) +
      '</div><div class="col">' +
      box("Top work today", "See all", "#/feed", top.map(function (i) { return row(i); }).join("") || nothing("No high priority work open.")) +
      box("What happened today", "See all", "#/feed", happened.map(function (e) { return row(e.item, e.item.owner + " · " + e.item.source + " · " + ago(e.at)); }).join("") || nothing("Nothing yet today.")) +
      box("Who is overloaded", "", "", nothing("Bar shows all open items.") + bars + warning) +
      "</div></div>";
  }

  function chips(kind, options) {
    return '<div class="group"><span class="muted">' + (kind === "source" ? "Source" : "Status") + ":</span>" +
      options.map(function (o) {
        return '<button class="chip' + (filters[kind] === o ? " on" : "") + '" data-do="filter" data-kind="' + kind + '" data-value="' + o + '">' + o + "</button>";
      }).join("") + "</div>";
  }
  // On phones the filter chips are swapped for two dropdowns
  function dropdown(kind, label, list) {
    return "<label>" + label + '<select data-filter="' + kind + '">' + options(list, filters[kind]) + "</select></label>";
  }
  function feed(all, urgentFirst) {
    const sources = ["All"].concat(SOURCES);
    const statuses = ["All", "Urgent", "Blocked", "New", "In progress", "Done", "Snoozed"];
    const list = sorted(all.filter(function (i) {
      if (filters.source !== "All" && i.source !== filters.source) return false;
      if (filters.status === "All") return isBlocked(i) || isOpen(i);
      if (filters.status === "Urgent") return isUrgent(i);
      if (filters.status === "Blocked") return isBlocked(i);
      return STATUS[i.status] === filters.status;
    }));
    // "Triage now" lifts urgent items above everything else
    if (urgentFirst) list.sort(function (a, b) { return isUrgent(b) - isUrgent(a); });
    return '<div class="narrow"><div class="head"><div><h1>Priority Feed</h1><p class="muted">' + (urgentFirst ? "Urgent items first, then blocked people." : "Blocked people first, then deadlines in the next 24 hours, then by urgency.") + ' Done and snoozed items have their own filters.</p></div>' +
      '<span class="pill">' + plural(list.length, filters.status === "All" ? "open item" : "item") + "</span></div>" +
      '<div class="card filters">' + chips("source", sources) + chips("status", statuses) + "</div>" +
      '<div class="drops">' + dropdown("source", "Source", sources) + dropdown("status", "Status", statuses) + "</div>" +
      (list.map(function (i) { return row(i); }).join("") ||
        state("Nothing here", "No items match these filters.", '<button class="btn primary" data-do="clear">Clear filters</button>')) + "</div>";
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
    // Focus mode hides the menu, search and footer
    document.body.classList.toggle("focusing", page === "focus");
    try {
      const all = items();
      if (page === "feed") {
        if (parts[1]) { filters.source = "All"; filters.status = { urgent: "Urgent", blocked: "Blocked" }[parts[1]] || "All"; }
        app.innerHTML = feed(all, parts[1] === "triage");
      } else if (page === "search") { app.innerHTML = search(); results(); }
      else if (page === "item") app.innerHTML = detail(all, Number(parts[1]));
      else if (page === "standup") app.innerHTML = standup(all);
      else if (page === "focus") app.innerHTML = focus(all);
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
      filters.source = filters.status = "All";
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
      filters.source = filters.status = "All";
      history.replaceState(null, "", "#/feed");
      return render();
    }

    if (what === "copy") {
      const field = document.getElementById("message");
      field.select();
      const ok = document.execCommand("copy");
      return toast(ok ? "Copied" : "Press Ctrl and C to copy");
    }

    const id = Number(button.closest("[data-id]").dataset.id);
    const item = items().find(function (i) { return i.id === id; });

    if (what === "assign") {
      const owner = document.getElementById("owner").value;
      save(id, { owner: owner });
      toast("Assigned to " + owner);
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
      save(id, { nudged: item.owner });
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
    query.words = document.getElementById("quickwords").value;
    query.person = query.source = "All";
    document.getElementById("quickwords").value = "";
    if (location.hash === "#/search") render();
    else location.hash = "#/search";
  });

  document.addEventListener("change", function (event) {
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
    if (["words", "person", "source"].indexOf(event.target.id) === -1) return;
    query[event.target.id] = event.target.value;
    results();
  });

  // The soft entrance plays when a screen opens, not after every click
  function enter() {
    app.classList.remove("enter");
    void app.offsetWidth;
    app.classList.add("enter");
  }
  window.addEventListener("hashchange", function () { render(); enter(); window.scrollTo(0, 0); });
  render();
  enter();
})();
