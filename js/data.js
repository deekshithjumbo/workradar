// Pretend data for WorkRadar. All people, companies and events are made up.
// Times are worked out from the moment the app is opened, so it always looks fresh.
(function () {
  const now = new Date();
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  // A time earlier today. Just after midnight the gaps shrink, so it never slips into yesterday.
  function today(minutesAgo) {
    const squeeze = Math.min(1, (now - midnight) / (600 * 60000));
    return new Date(now.getTime() - minutesAgo * 60000 * squeeze);
  }
  function daysAgo(days) {
    return new Date(now.getTime() - days * 24 * 60 * 60000);
  }

  const team = [
    { name: "Arjun", role: "Backend developer" },
    { name: "Meera", role: "App developer" },
    { name: "Rohan", role: "Web developer" },
    { name: "Sneha", role: "Product designer" },
    { name: "Karthik", role: "Tester" },
    { name: "Divya", role: "Data analyst" },
    { name: "Vikram", role: "DevOps engineer" },
    { name: "Nisha", role: "Product designer" }
  ];

  // Columns: source, title, from, owner, priority, status, time, description
  const rows = [
    // Urgent and not done (3)
    ["Slack", "Customers charged twice on UPI payments", "Customer support", "Rohan", "urgent", "in progress", today(25), "Support reports 14 customers in Indiranagar paid twice for one order since lunch. Refunds are needed."],
    ["Jira", "Checkout crashes when a coupon is applied", "Karthik", "Meera", "urgent", "new", today(50), "The app closes when a coupon is used on orders above ₹500."],
    ["Email", "Restaurant partner says orders are not arriving", "Partner success team", "Divya", "urgent", "in progress", today(95), "A large Koramangala partner missed 9 orders this morning and wants an update today."],

    // Blocked (2)
    ["Jira", "New payment gateway integration", "Arjun", "Arjun", "high", "blocked", today(70), "The code is ready to test but cannot run without access to the payment provider."],
    ["Slack", "New order tracking screen", "Meera", "Meera", "high", "blocked", today(120), "Building cannot continue until the final design is approved."],

    // Done today (5)
    ["GitHub", "Fix slow restaurant search", "Arjun", "Arjun", "high", "done", today(40), "Search results now load in under 1 second."],
    ["Jira", "Add delivery tip option", "Meera", "Meera", "normal", "done", today(110), "Customers can add a tip of ₹20, ₹30 or ₹50."],
    ["Email", "Reply to app store review complaints", "Customer support", "Sneha", "normal", "done", today(180), "Replies sent to 12 reviews about late deliveries."],
    ["GitHub", "Correct delivery fee rounding", "Rohan", "Rohan", "high", "done", today(240), "Fees now round to the nearest rupee."],
    ["Slack", "Test the weekend offer banner", "Divya", "Karthik", "normal", "done", today(300), "Banner checked on small and large phones."],

    // Snoozed (1)
    ["Email", "Vendor proposal for SMS alerts", "Sales contact at an SMS vendor", "Divya", "low", "snoozed", daysAgo(1), "Offer of ₹0.18 per message. Not needed until next month."],

    // Everything else
    ["GitHub", "Review: save favourite addresses", "Rohan", "Arjun", "high", "new", today(15), "A code change is waiting for review."],
    ["Jira", "Show live rider location more often", "Karthik", "Meera", "high", "in progress", today(60), "The rider pin on the map updates only every 30 seconds."],
    ["Slack", "Plan the New Year's Eve order rush", "Divya", "Rohan", "high", "new", today(85), "Orders may triple on 31 December. A readiness plan is needed."],
    ["Email", "Food safety licence details on restaurant pages", "Legal team", "Sneha", "high", "new", today(140), "Each restaurant page should show its licence number."],
    ["GitHub", "Upgrade the sign-in code library", "Automated update", "Arjun", "normal", "new", today(160), "A newer, safer version is available."],
    ["Jira", "Reorder button on past orders", "Sneha", "Rohan", "normal", "in progress", today(200), "Let customers repeat a past order in one tap."],
    ["Slack", "Rain surge message wording", "Customer support", "Sneha", "normal", "new", today(210), "Customers are confused by the extra fee shown during rain."],
    ["Email", "Weekly delivery time report", "Operations team", "Divya", "normal", "in progress", today(260), "Average delivery in HSR Layout rose from 31 to 38 minutes."],
    ["GitHub", "Add tests for order cancellation", "Karthik", "Karthik", "normal", "in progress", today(280), "Cancellation has no automatic checks yet."],
    ["Jira", "Dark mode for the rider app", "Operations team", "Meera", "low", "new", today(320), "Riders find the screen too bright at night."],
    ["Slack", "Pick a date for the team lunch", "Sneha", "Rohan", "low", "new", today(350), "Options are Friday or next Tuesday."],
    ["Email", "Invite to a restaurant partner meet-up", "Partner success team", "Sneha", "low", "new", daysAgo(1), "A meet-up in Jayanagar next month."],
    ["Jira", "Vegetarian-only filter remembers choice", "Karthik", "Rohan", "normal", "new", daysAgo(1), "The filter resets every time the app is reopened."],
    ["GitHub", "Tidy up old discount code", "Arjun", "Arjun", "low", "new", daysAgo(2), "Remove code for offers that have ended."],
    ["Slack", "Rider payout questions", "Operations team", "Divya", "normal", "in progress", daysAgo(1), "Some riders say weekend bonuses look lower than expected."],
    ["Email", "Customer interview notes", "Sneha", "Sneha", "normal", "in progress", daysAgo(2), "Notes from 6 customers about why they stop ordering."],
    ["Jira", "Kannada language option", "Sneha", "Meera", "normal", "new", daysAgo(3), "Offer the app in Kannada as well as English."],
    ["GitHub", "Smaller app download size", "Rohan", "Rohan", "low", "new", daysAgo(3), "The app has grown to 90 MB."],
    ["Slack", "Ideas for reducing food packaging", "Divya", "Rohan", "low", "new", daysAgo(4), "Collecting suggestions from the team."],
    ["GitHub", "Speed up app releases", "Arjun", "Vikram", "high", "in progress", today(100), "Releasing a new version takes 40 minutes. The aim is under 15."],
    ["Slack", "Add servers before the New Year's Eve rush", "Rohan", "Vikram", "normal", "new", today(220), "Extra capacity is needed so the app stays fast on 31 December."],
    ["Email", "Monthly cloud hosting bill review", "Finance team", "Vikram", "low", "new", daysAgo(1), "The bill rose to ₹2,40,000 this month."],
    ["Jira", "Redesign the order rating screen", "Customer support", "Nisha", "normal", "in progress", today(130), "Few customers rate their orders on the current screen."],
    ["Slack", "Icons for new food categories", "Meera", "Nisha", "normal", "new", today(270), "Icons are needed for millet, vegan and late-night food."],
    ["Email", "Restaurant partner feedback on menu photos", "Partner success team", "Nisha", "low", "new", daysAgo(2), "Partners say photos look cropped on small phones."],
    ["GitHub", "Fix map pin jumping on the tracking page", "Karthik", "Rohan", "normal", "done", daysAgo(1), "The rider pin now moves smoothly."],
    ["Jira", "Set up alerts for failed payments", "Arjun", "Vikram", "high", "done", daysAgo(1), "The team is now told within 5 minutes if payments start failing."],
    ["Slack", "New empty cart illustration", "Sneha", "Nisha", "low", "done", daysAgo(1), "The new drawing is ready for the app."]
  ];

  const items = rows.map(function (r, i) {
    return { id: i + 1, source: r[0], title: r[1], from: r[2], owner: r[3], priority: r[4], status: r[5], time: r[6], description: r[7] };
  });

  // Due dates, as hours from now, by item number. Under 24 hours counts as "due soon".
  const dueInHours = { 1: 4, 15: 9, 19: 22, 14: 72, 28: 120, 17: -24, 18: -3 };
  items.forEach(function (item) {
    if (dueInHours[item.id]) item.due = new Date(now.getTime() + dueInHours[item.id] * 3600000);
  });

  // What the blocked items are waiting on, and since when (used by the blocked timer).
  Object.assign(items[3], { waitingOn: "Payment API keys", blockedSince: daysAgo(2) });
  Object.assign(items[4], { waitingOn: "Design sign-off", blockedSince: daysAgo(1) });

  // Some history: who was recently given what, and work finished last week (Monday to Sunday).
  const monday = midnight.getTime() - ((now.getDay() + 6) % 7) * 86400000;
  function lastWeek(daysBack) { return new Date(monday - daysBack * 86400000 + 15 * 3600000); }
  Object.assign(items[11], { assignedAt: today(20), assignedTo: "Arjun" });
  Object.assign(items[15], { assignedAt: today(150), assignedTo: "Arjun" });
  [
    ["Jira", "Show restaurant opening hours", "Sneha", "Meera", "normal", 6, "Hours now show on each restaurant page."],
    ["GitHub", "Stop duplicate order emails", "Karthik", "Arjun", "high", 5, "Customers now get one email for each order."],
    ["Slack", "Rider onboarding checklist", "Operations team", "Divya", "normal", 4, "New riders have a one-page checklist."],
    ["Email", "Renew the maps service plan", "Finance team", "Vikram", "high", 3, "Renewed for ₹1,80,000 a year."],
    ["Jira", "Clearer refund status screen", "Customer support", "Nisha", "normal", 3, "Customers can see where their refund is."],
    ["GitHub", "Faster home screen", "Rohan", "Rohan", "normal", 2, "The home screen opens in 2 seconds."]
  ].forEach(function (r, i) {
    const at = lastWeek(r[5]);
    const item = { id: items.length + 1, source: r[0], title: r[1], from: r[2], owner: r[3], priority: r[4], status: "done", time: at, description: r[6] };
    if (i < 3) Object.assign(item, { assignedAt: new Date(at - 86400000), assignedTo: r[3] });
    if (i === 1) item.blockedSince = new Date(at - 2 * 86400000);
    items.push(item);
  });

  window.WORKRADAR_DATA = { team: team, items: items };
})();
