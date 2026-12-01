const state = { cards: [], filtered: [], selected: null, meaning: "light" };

const $ = (selector) => document.querySelector(selector);
const listEl = $("#card-list");
const detailEl = $("#detail");
const searchEl = $("#search");
const suitEl = $("#suit-filter");

const titleCase = (value) => String(value).replace(/\b\w/g, (c) => c.toUpperCase());
const suitName = (suit) => suit === "major" ? "Major Arcana" : titleCase(suit);

async function init() {
  try {
    const response = await fetch("./cards.json");
    if (!response.ok) throw new Error(`Could not load cards.json (${response.status})`);
    state.cards = await response.json();
    state.filtered = [...state.cards];
    renderList();
    const first = state.cards.find(card => card.suit === "major") || state.cards[0];
    if (first) selectCard(first.name);
  } catch (error) {
    listEl.innerHTML = "";
    $("#result-count").textContent = "Unavailable";
    $("#empty-state").hidden = false;
    $("#empty-state").textContent = "The card data could not be loaded. Check that cards.json is in the same folder as index.html.";
    console.error(error);
  }
}

function matchesSearch(card, query) {
  if (!query) return true;
  const haystack = [
    card.name, card.suit, card.rank, ...(card.keywords || []),
    ...(card.fortune_telling || []),
    ...(card.meanings?.light || []), ...(card.meanings?.shadow || [])
  ].join(" ").toLowerCase();
  return haystack.includes(query.toLowerCase());
}

function applyFilters() {
  const query = searchEl.value.trim();
  const suit = suitEl.value;
  state.filtered = state.cards.filter(card =>
    (suit === "all" || card.suit === suit) && matchesSearch(card, query)
  );
  renderList();
  if (!state.filtered.some(card => card.name === state.selected)) {
    if (state.filtered[0]) selectCard(state.filtered[0].name);
    else renderEmptyDetail();
  } else {
    markActive();
  }
}

function renderList() {
  listEl.innerHTML = "";
  $("#result-count").textContent = `${state.filtered.length} ${state.filtered.length === 1 ? "card" : "cards"}`;
  $("#empty-state").hidden = state.filtered.length !== 0;
  state.filtered.forEach(card => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "card-item";
    button.dataset.name = card.name;
    button.setAttribute("aria-pressed", String(card.name === state.selected));
    const number = document.createElement("span");
    number.className = "card-number";
    number.textContent = card.suit === "major" ? String(card.rank).padStart(2, "0") : String(card.rank).toUpperCase();
    const name = document.createElement("span");
    name.className = "card-name";
    name.textContent = titleCase(card.name);
    const suit = document.createElement("span");
    suit.className = "card-suit";
    suit.textContent = card.suit === "major" ? "MAJOR" : card.suit;
    button.append(number, name, suit);
    button.addEventListener("click", () => selectCard(card.name));
    listEl.append(button);
  });
  markActive();
}

function markActive() {
  listEl.querySelectorAll(".card-item").forEach(button => {
    const active = button.dataset.name === state.selected;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });
}

function selectCard(name) {
  const card = state.cards.find(item => item.name === name);
  if (!card) return;
  state.selected = card.name;
  state.meaning = "light";
  markActive();
  renderDetail(card);
}

function makeList(items, className) {
  const ul = document.createElement("ul");
  ul.className = className;
  (items || []).forEach(item => {
    const li = document.createElement("li");
    li.textContent = item;
    ul.append(li);
  });
  return ul;
}

function renderDetail(card) {
  detailEl.innerHTML = "";
  const wrap = document.createElement("div");
  wrap.className = "card-detail";

  const top = document.createElement("div");
  top.className = "detail-topline";
  const label = document.createElement("span");
  label.className = "eyebrow";
  label.textContent = suitName(card.suit);
  const number = document.createElement("span");
  number.className = "detail-number";
  number.textContent = `CARD ${String(card.rank).toUpperCase()}`;
  top.append(label, number);

  const heading = document.createElement("h2");
  heading.className = "card-heading";
  heading.textContent = titleCase(card.name);
  const subtitle = document.createElement("p");
  subtitle.className = "card-subtitle";
  subtitle.textContent = `${suitName(card.suit)} · ${card.keywords?.length || 0} keywords`;

  const keywords = document.createElement("div");
  keywords.className = "keywords";
  (card.keywords || []).forEach(word => {
    const chip = document.createElement("span");
    chip.className = "keyword";
    chip.textContent = word;
    keywords.append(chip);
  });

  const tabs = document.createElement("div");
  tabs.className = "meaning-tabs";
  tabs.setAttribute("role", "tablist");
  tabs.setAttribute("aria-label", "Meaning type");
  [["light", "Light meaning"], ["shadow", "Shadow meaning"]].forEach(([key, text]) => {
    const tab = document.createElement("button");
    tab.className = "tab";
    tab.type = "button";
    tab.role = "tab";
    tab.textContent = text;
    tab.setAttribute("aria-selected", String(state.meaning === key));
    tab.addEventListener("click", () => {
      state.meaning = key;
      renderDetail(card);
    });
    tabs.append(tab);
  });

  const meaning = document.createElement("section");
  meaning.className = "meaning-content";
  const meaningTitle = document.createElement("h3");
  meaningTitle.textContent = state.meaning === "light" ? "When the light is on" : "When the shadow appears";
  meaning.append(meaningTitle, makeList(card.meanings?.[state.meaning], "meaning-list"));

  const fortune = document.createElement("section");
  fortune.className = "fortune-section";
  const fortuneTitle = document.createElement("h3");
  fortuneTitle.textContent = "Fortune-telling";
  fortune.append(fortuneTitle, makeList(card.fortune_telling, "fortune-list"));

  const nav = document.createElement("div");
  nav.className = "detail-nav";
  const currentIndex = state.cards.findIndex(item => item.name === card.name);
  const previous = state.cards[(currentIndex - 1 + state.cards.length) % state.cards.length];
  const next = state.cards[(currentIndex + 1) % state.cards.length];
  const prevButton = document.createElement("button");
  prevButton.type = "button";
  prevButton.textContent = `← ${titleCase(previous.name)}`;
  prevButton.addEventListener("click", () => selectCard(previous.name));
  const nextButton = document.createElement("button");
  nextButton.type = "button";
  nextButton.textContent = `${titleCase(next.name)} →`;
  nextButton.addEventListener("click", () => selectCard(next.name));
  nav.append(prevButton, nextButton);

  wrap.append(top, heading, subtitle, keywords, tabs, meaning, fortune, nav);
  detailEl.append(wrap);
  if (window.matchMedia("(max-width: 760px)").matches) {
    detailEl.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

function renderEmptyDetail() {
  state.selected = null;
  detailEl.innerHTML = '<div class="welcome-state"><div class="welcome-star">✳</div><p class="eyebrow">NO MATCHES</p><h2>Nothing in this<br><em>part of the deck.</em></h2><p>Try a different search or choose another suit.</p></div>';
  markActive();
}

function drawRandom() {
  const pool = state.filtered.length ? state.filtered : state.cards;
  const choices = pool.filter(card => card.name !== state.selected);
  const pickFrom = choices.length ? choices : pool;
  if (pickFrom.length) selectCard(pickFrom[Math.floor(Math.random() * pickFrom.length)].name);
}

searchEl.addEventListener("input", applyFilters);
suitEl.addEventListener("change", applyFilters);
$("#random-card").addEventListener("click", drawRandom);
$("#welcome-random").addEventListener("click", drawRandom);
document.addEventListener("keydown", event => {
  if (event.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) {
    event.preventDefault();
    searchEl.focus();
  }
  if (event.key === "Escape" && document.activeElement === searchEl) {
    searchEl.value = "";
    applyFilters();
    searchEl.blur();
  }
});

init();
