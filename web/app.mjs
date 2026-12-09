import { coins } from "./coins.mjs";
import { series, quiz } from "./model.mjs";
const $ = (id) => document.getElementById(id),
  fmt = (n) => (n == null ? "—" : n.toLocaleString("en-CA")),
  params = new URLSearchParams(location.search);
let kind = Object.hasOwn(coins, params.get("coin")) ? params.get("coin") : "25",
  year = params.get("year") || "1991",
  cross = params.get("view") === "year";
for (const [id, c] of Object.entries(coins))
  $("kind").add(new Option(c.label + " · " + id + "¢", id));
function show(update = true) {
  const c = coins[kind],
    years = Object.keys(c.years);
  if (!years.includes(year))
    year = years.reduce((a, b) =>
      Math.abs(+b - year) < Math.abs(+a - year) ? b : a,
    );
  $("kind").value = kind;
  $("year").replaceChildren(...years.map((y) => new Option(y, y)));
  $("year").value = year;
  $("prev").disabled = year === years[0];
  $("next").disabled = year === years.at(-1);
  $("coin").textContent = kind + "¢\n" + year;
  const n = c.years[year];
  $("number").textContent = fmt(n) + " made for circulation";
  const older = years[years.indexOf(year) - 1],
    old = c.years[older];
  $("explain").textContent =
    old > 0 && n > 0
      ? "The Mint made about " +
        (Math.max(n, old) / Math.min(n, old)).toLocaleString("en-CA", {
          maximumFractionDigits: 2,
        }) +
        " times as many in " +
        (n > old ? year : older) +
        " as in " +
        (n > old ? older : year) +
        "."
      : "See how this year compares with the other selected years.";
  $("source").href = c.source;
  $("save").href =
    "/collectorcatalogue/?kind=Coin&item=" +
    encodeURIComponent(year + " Canadian " + kind + "¢");
  $("q").value =
    "Canada " + kind + " cent" + (kind === "1" ? "" : "s") + " " + year;
  $("heading").textContent = cross
    ? "Across denominations in " + year
    : c.label + " production by selected year";
  $("switch").textContent = cross
    ? "Compare years for this coin"
    : "Compare coins in this year";
  const rows = series(coins, kind, year, cross),
    max = Math.max(1, ...rows.map((r) => r.n || 0));
  $("bars").replaceChildren(
    ...rows.map((r) => {
      let b = document.createElement("button"),
        line = document.createElement("span");
      b.append(
        Object.assign(document.createElement("b"), { textContent: r.label }),
        document.createTextNode(fmt(r.n)),
        line,
      );
      line.style.width = (100 * (r.n || 0)) / max + "%";
      b.setAttribute(
        "aria-pressed",
        String(r.year === year && r.kind === kind),
      );
      b.disabled = r.n == null;
      b.onclick = () => {
        let i = rows.indexOf(r);
        kind = r.kind;
        year = r.year;
        show();
        $("bars").children[i].focus({ preventScroll: true });
      };
      return b;
    }),
  );
  if (update)
    history.replaceState(
      null,
      "",
      "?" +
        new URLSearchParams({
          coin: kind,
          year,
          view: cross ? "year" : "coin",
        }),
    );
}
$("kind").onchange = (e) => {
  kind = e.target.value;
  show();
};
$("year").onchange = (e) => {
  year = e.target.value;
  show();
};
$("switch").onclick = () => {
  cross = !cross;
  show();
};
for (const [id, step] of [
  ["prev", -1],
  ["next", 1],
])
  $(id).onclick = () => {
    const y = Object.keys(coins[kind].years);
    year = y[y.indexOf(year) + step];
    show();
  };
show(false);
function ask(first = false) {
  const c = first
      ? coins[25]
      : Object.values(coins)[
          Math.floor(Math.random() * Object.keys(coins).length)
        ],
    years = first ? ["1990", "1991", "1992"] : quiz(c.years);
  $("question").textContent =
    c.label + " · Choose the year with the fewest made.";
  $("result").textContent = "";
  const min = Math.min(...years.map((y) => c.years[y]));
  $("answers").replaceChildren(
    ...years.map((y) => {
      let b = document.createElement("button");
      b.textContent = y;
      b.onclick = () => {
        $("result").textContent =
          (c.years[y] === min ? "Right! " : "Take another look. ") +
          years.map((t) => t + " · " + fmt(c.years[t])).join(" / ");
      };
      return b;
    }),
  );
}
ask(true);
$("again").onclick = () => ask();
$("lookup").onsubmit = async (e) => {
  e.preventDefault();
  const form = e.currentTarget,
    b = form.querySelector("button"),
    q = $("q").value.trim();
  if (q.length < 2) return;
  b.disabled = true;
  $("results").replaceChildren();
  $("notice").textContent = "Checking Numista…";
  try {
    const r = await fetch(
      "https://coolcode-visitor-api.jeffdyer.workers.dev/api/mintmarks/search",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ q }),
        cache: "no-store",
        credentials: "omit",
        referrerPolicy: "no-referrer",
      },
    );
    if (!r.ok) {
      $("notice").textContent =
        r.status === 429
          ? "The shared lookup limit was reached. Try Numista directly."
          : "Live lookup is unavailable. Use the Numista link below.";
      return;
    }
    const html = await r.text(),
      doc = new DOMParser().parseFromString(html, "text/html");
    for (const a of doc.querySelectorAll("a[data-n]")) {
      const id = a.dataset.n;
      if (!/^\d+$/.test(id)) continue;
      const link = document.createElement("a");
      link.href = "https://en.numista.com/" + id;
      link.textContent = a.textContent;
      link.rel = "noreferrer";
      $("results").append(link);
    }
    $("notice").textContent = $("results").children.length
      ? "Numista matches for “" + q + "” · Open an N# to check the issue."
      : "No matches. Try a shorter description.";
  } catch {
    $("notice").textContent =
      "Could not reach the lookup. Try Numista directly.";
  } finally {
    b.disabled = false;
  }
};
addEventListener("pagehide", () => {
  $("results").replaceChildren();
  $("notice").textContent = "";
});
