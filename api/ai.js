// Runs on Vercel, never in the browser. The Gemini key comes from the GEMINI_API_KEY setting there.
globalThis.window = globalThis.window || {};

const STATUSES = ["new", "in progress", "blocked", "done", "snoozed"];

// Fresh pretend data each time, so "due in 4 hours" is measured from now
function loadData() {
  delete require.cache[require.resolve("../js/data.js")];
  require("../js/data.js");
  return window.WORKRADAR_DATA;
}

// The browser only says which items changed. No free text is accepted, so nobody can use this to ask Gemini other things.
function currentItems(data, changes) {
  const names = data.team.map(function (p) { return p.name; });
  (Array.isArray(changes) ? changes.slice(0, 100) : []).forEach(function (c) {
    const item = data.items.find(function (i) { return i.id === (c && c.id); });
    if (!item) return;
    if (STATUSES.includes(c.status)) item.status = c.status;
    if (names.includes(c.owner)) item.owner = c.owner;
    if (c.blocked === true) item.stillBlocked = true;
  });
  return data.items.filter(function (i) { return i.status !== "done"; }).map(function (i) {
    const blocked = i.status === "blocked" || (i.status === "snoozed" && !!i.stillBlocked);
    return {
      id: i.id, title: i.title, about: i.description, owner: i.owner, priority: i.priority, status: i.status,
      waitingOn: blocked ? i.waitingOn : undefined,
      dueInHours: i.due ? Math.round((new Date(i.due) - Date.now()) / 3600000) : undefined
    };
  });
}

const TASKS = {
  summary: {
    prompt: "You help a team lead start the day. In 2 or 3 short plain sentences (under 60 words), say who is blocked and on what, what is urgent, and what to start with. Use only the data given. No headings, lists or markdown.",
    schema: { type: "OBJECT", properties: { text: { type: "STRING" } }, required: ["text"] }
  },
  risk: {
    prompt: "List up to 6 tasks most likely to miss their deadline, riskiest first. Only use tasks that have dueInHours (negative means already overdue) or are blocked. For each give its id, a level of High, Medium or Low, and a plain reason under 20 words. Use only the data given.",
    schema: {
      type: "OBJECT", required: ["risks"],
      properties: { risks: { type: "ARRAY", items: { type: "OBJECT", required: ["id", "level", "reason"], properties: { id: { type: "INTEGER" }, level: { type: "STRING", enum: ["High", "Medium", "Low"] }, reason: { type: "STRING" } } } } }
    }
  }
};

module.exports = async function (req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ error: "Use POST" });
  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(500).json({ error: "GEMINI_API_KEY is not set in Vercel" });
  const body = req.body || {};
  const task = Object.prototype.hasOwnProperty.call(TASKS, body.type) && TASKS[body.type];
  if (!task) return res.status(400).json({ error: "Unknown request" });

  try {
    const items = currentItems(loadData(), body.changes);
    const request = {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: task.prompt }] },
        contents: [{ role: "user", parts: [{ text: JSON.stringify(items) }] }],
        generationConfig: { responseMimeType: "application/json", responseSchema: task.schema }
      })
    };
    // Google's models are sometimes busy (503) or retired (404), so try backups in turn
    const models = [process.env.GEMINI_MODEL || "gemini-3.8-flash", "gemini-flash-latest", "gemini-3.6-flash", "gemini-3.5-flash-lite"];
    let reply;
    for (const model of models) {
      try {
        reply = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent",
          Object.assign({ signal: AbortSignal.timeout(10000) }, request));
      } catch (e) {
        console.error(model, e.message);
        continue;
      }
      if (reply.ok || ![404, 429, 500, 503].includes(reply.status)) break;
      console.error(model, reply.status);
    }
    if (!reply) return res.status(502).json({ error: "Gemini did not answer in time" });
    if (!reply.ok) {
      console.error("Gemini error", reply.status, (await reply.text()).slice(0, 500));
      return res.status(502).json({ error: "Gemini answered with error " + reply.status });
    }
    const answer = await reply.json();
    const text = answer.candidates[0].content.parts.filter(function (p) { return !p.thought; }).map(function (p) { return p.text || ""; }).join("");
    return res.status(200).json(JSON.parse(text));
  } catch (e) {
    console.error(e.message);
    return res.status(502).json({ error: "The AI could not answer" });
  }
};
