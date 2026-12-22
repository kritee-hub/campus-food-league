(function (root) {
  "use strict";

  const seeds = [
    ["The Snack Pack", 8, 920, "🍟"],
    ["Biryani Battalion", 10, 840, "🍛"],
    ["Midnight Munchers", 7, 760, "🌙"],
    ["Campus Crunch", 6, 690, "🍕"],
    ["The Foodies", 9, 610, "🍜"],
    ["Dosa Drifters", 4, 560, "🥞"],
    ["Chai Circle", 4, 510, "☕"],
    ["Tiffin Titans", 4, 470, "🍱"],
    ["Curry Club", 4, 420, "🥘"],
    ["Roll Rangers", 4, 380, "🌯"],
    ["Pasta Pals", 4, 340, "🍝"],
    ["Toast Team", 4, 300, "🍞"]
  ];

  function fresh() {
    return {
      version: 1,
      profile: null,
      orders: [],
      squads: seeds.map(([name, members, points, emoji], index) => ({
        id: index + 1, name, members, points, emoji,
        captain: "Demo captain " + (index + 1),
        challenge: index < 4 ? "completed" : index < 6 ? "joined" : "none"
      }))
    };
  }

  function valid(state) {
    if (!state || state.version !== 1 || !Array.isArray(state.squads) || !state.squads.length) return false;
    const ids = new Set();
    const names = new Set();
    for (const squad of state.squads) {
      if (!squad || !Number.isInteger(squad.id) || squad.id < 1 || ids.has(squad.id) ||
          typeof squad.name !== "string" || !squad.name.trim() || squad.name.length > 28 ||
          names.has(squad.name.toLowerCase()) || !Number.isInteger(squad.members) ||
          squad.members < 4 || squad.members > 10 || !Number.isInteger(squad.points) ||
          squad.points < 0 || typeof squad.captain !== "string" || typeof squad.emoji !== "string" ||
          !["none", "joined", "completed"].includes(squad.challenge)) return false;
      ids.add(squad.id);
      names.add(squad.name.toLowerCase());
    }
    if (state.orders !== undefined && (!Array.isArray(state.orders) || !state.orders.every(order => typeof order === "string"))) return false;
    return state.profile === null || Boolean(state.profile &&
      typeof state.profile.name === "string" && state.profile.name.trim() &&
      ids.has(state.profile.squadId) && Number.isInteger(state.profile.points) && state.profile.points >= 0);
  }

  function cleanName(value, limit, label) {
    const name = String(value || "").trim().replace(/\s+/g, " ");
    if (name.length < 2 || name.length > limit) throw new Error(label + " must be 2–" + limit + " characters.");
    return name;
  }

  function create(state, student, title, members) {
    if (state.profile) throw new Error("Your demo profile already belongs to a squad.");
    const captain = cleanName(student, 40, "Your name");
    const name = cleanName(title, 28, "Squad name");
    if (state.squads.some(squad => squad.name.toLowerCase() === name.toLowerCase())) {
      throw new Error("That squad name is already taken.");
    }
    if (!Number.isInteger(members) || members < 4 || members > 10) throw new Error("Choose 4–10 members.");
    const id = Math.max(...state.squads.map(squad => squad.id)) + 1;
    state.squads.push({ id, name, members, captain, points: 0, emoji: "🍔", challenge: "none" });
    state.profile = { name: captain, squadId: id, points: 0 };
  }

  function join(state, student, id) {
    if (state.profile) throw new Error("Your demo profile already belongs to a squad.");
    const name = cleanName(student, 40, "Your name");
    const squad = state.squads.find(item => item.id === id);
    if (!squad) throw new Error("Squad not found.");
    if (squad.members >= 10) throw new Error("This squad is full.");
    squad.members += 1;
    state.profile = { name, squadId: id, points: 0 };
  }

  function challenge(state, action) {
    const squad = state.profile && state.squads.find(item => item.id === state.profile.squadId);
    if (!squad) throw new Error("Create or join a squad first.");
    if (action === "join" && squad.challenge === "none") {
      squad.challenge = "joined";
    } else if (action === "complete" && squad.challenge === "joined") {
      squad.challenge = "completed";
      squad.points += 50;
      state.profile.points += 50;
    } else {
      throw new Error("This challenge action is already completed or unavailable.");
    }
  }

  function settleOrder(state, orderId) {
    if (!state.profile) return 0;
    const orders = state.orders || (state.orders = []);
    if (orders.includes(orderId)) return 0;
    const squad = state.squads.find(item => item.id === state.profile.squadId);
    if (!squad) return 0;
    orders.push(orderId);
    squad.points += 20;
    state.profile.points += 20;
    return 20;
  }

  function totals(state) {
    return {
      members: state.squads.reduce((total, squad) => total + squad.members, 0),
      squads: state.squads.length,
      participating: state.squads.filter(squad => squad.challenge !== "none").length
    };
  }

  const api = { fresh, valid, create, join, challenge, settleOrder, totals };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.League = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
