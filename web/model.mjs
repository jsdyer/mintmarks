export function series(all, k, y, cross) {
  return cross
    ? Object.entries(all).map(([kind, c]) => ({
        kind,
        year: y,
        label: kind + "¢",
        n: c.years[y],
      }))
    : Object.entries(all[k].years).map(([year, n]) => ({
        kind: k,
        year,
        label: year,
        n,
      }));
}
export function quiz(years, random = Math.random) {
  let bag = Object.keys(years).filter((y) => years[y] > 0),
    a = [];
  while (bag.length && a.length < 3)
    a.push(bag.splice(Math.floor(random() * bag.length), 1)[0]);
  return a.sort();
}
