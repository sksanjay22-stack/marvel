import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { heroes, movies, portrait, poster, film } from "../src/catalog.js";
test("Profiles have stable IDs, complete dossiers and valid film links", () => {
  for (const [index, h] of heroes.entries()) {
    assert.equal(h.id, index);
    for (const key of [
      "name",
      "role",
      "real",
      "origin",
      "powers",
      "skills",
      "strength",
      "weakness",
      "debut",
      "teams",
      "fact",
      "stories",
      "films",
    ])
      assert.ok(h[key]?.length, h.name + " " + key);
    assert.ok(existsSync("public/" + portrait(h)));
    assert.equal(h.scores.length, 4);
    assert.ok(h.scores.every((n) => Number.isInteger(n) && n >= 1 && n <= 10));
    for (const id of h.films) assert.ok(film(id), h.name + " " + id);
  }
});
test("Film posters and connected films resolve", () => {
  for (const m of movies) {
    assert.ok(existsSync("public/" + poster(m)));
    for (const id of m.related) assert.ok(film(id));
  }
});

import hq from "../src/data/headquarters.json" with { type: "json" };
test("HQ team, mission and battle references resolve", () => {
  for (const row of [...hq.teams, ...hq.battles, ...hq.missions]) {
    const ids = row.at(-1);
    assert.equal(new Set(ids).size, ids.length);
    for (const id of ids) assert.ok(heroes[id]?.name);
  }
  for (const team of hq.teams)
    for (const id of team[3])
      assert.ok(heroes[id].achievement && heroes[id].position);
  for (const battle of hq.battles) assert.ok(film(battle[4]));
  for (const [, , , key, id] of hq.events) assert.ok(hq[key][id]);
});
import { library } from "../src/catalog.js";
test("Movie shelves partition the archive and keep viewing orders independent", () => {
  const list = (filter, order = "Release order") => library("", filter, order);
  assert.deepEqual(
    [...list("Infinity Saga"), ...list("Multiverse Saga")],
    movies,
  );
  assert.deepEqual(list("All films", "Newest first"), [...movies].reverse());
  assert.equal(list("All films", "Story order")[0].id, 5);
  assert.ok(
    library("Tony Stark", "Phase 1", "Release order").some((m) => m.id === 1),
  );
  assert.ok(list("Avengers").some((m) => m.id === 22));
  assert.ok(list("Multiverse").some((m) => m.id === 28));
});
import comics from "../src/data/comics.json" with { type: "json" };
const { books, paths } = comics;
test("Comic guides are linked to profiles and reading paths resolve", () => {
  const ids = new Set(books.map((b) => b.id));
  assert.equal(ids.size, books.length);
  for (const h of heroes)
    assert.deepEqual(
      books.filter((b) => b.hero === h.id).map((b) => b.title),
      h.stories,
    );
  for (const b of books) assert.ok(b.start.includes("#") && b.year && b.intro);
  for (const [, path] of paths) assert.ok(path.every((id) => ids.has(id)));
});
import worlds from "../src/data/worlds.json" with { type: "json" };
test("Atlas destinations, connections, films and characters resolve", () => {
  assert.equal(new Set(worlds.map((w) => w.id)).size, worlds.length);
  worlds.forEach((w, i) => {
    assert.ok(w.films.length && w.films.every((id) => film(id)));
    assert.ok(w.people.every((id) => heroes[id]));
    assert.ok(w.links.every((j) => j !== i && worlds[j].links.includes(i)));
  });
});
import { guides } from "../src/catalog.js";
test("Knowledge topics, stones and quiz keys are complete", () => {
  assert.equal(guides.hub.length, guides.links.length);
  assert.equal(new Set(guides.stones.map((s) => s[0])).size, 6);
  for (const stone of guides.stones) assert.ok(film(stone[4]));
  for (const [q, options, correct, reason] of guides.quiz)
    assert.ok(
      q &&
        options[correct] &&
        reason &&
        new Set(options).size === options.length,
    );
});
