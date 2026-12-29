import heroes from "./data/characters.json" with { type: "json" };
import movies from "./data/movies.json" with { type: "json" };
import guides from "./data/guides.json" with { type: "json" };
export { heroes, movies, guides };
export const film = (id) => movies.find((m) => m.id === Number(id));
export const portrait = (h) => h.portrait || "./art/h" + h.id + ".jpg";
export const poster = (m) => "./art/" + m.id + ".jpg";
export const match = (q, ...fields) =>
  fields.join(" ").toLowerCase().includes(q.trim().toLowerCase());
export function library(q, filter, order) {
  return movies
    .filter(
      (m) =>
        match(
          q.trim(),
          m.name,
          m.cast,
          m.date,
          ...heroes.filter((h) => h.films.includes(m.id)).map((h) => h.name),
        ) &&
        (filter === "All films" ||
          (filter === "Infinity Saga" && m.phase <= 3) ||
          (filter === "Multiverse Saga" && m.phase >= 4) ||
          m[
            filter === "Avengers"
              ? "avengers"
              : filter === "Multiverse"
                ? "multi"
                : filter
          ] === true ||
          filter === "Phase " + m.phase),
    )
    .sort((a, b) =>
      order === "Newest first"
        ? b.id - a.id
        : order === "A–Z"
          ? a.name.localeCompare(b.name)
          : order === "Story order"
            ? a.order - b.order
            : a.id - b.id,
    );
}
