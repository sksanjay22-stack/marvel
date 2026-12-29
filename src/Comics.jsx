import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Bookmark,
  Check,
  ArrowUpRight,
  ArrowRight,
  BookOpen,
} from "lucide-react";
import comics from "./data/comics.json";
import { heroes, portrait } from "./catalog";
import { Query } from "./Archive";
import "./comics.css";

const { books, paths } = comics;
const shelfKey = "marvel.comics.v1";
const findBook = (id) => books.find((b) => b.id === Number(id));
const initial = {
  q: "",
  hero: "",
  era: "",
  sort: "Title",
  tab: "All",
  path: "",
};
function read(store, key, fallback) {
  try {
    return JSON.parse(window[store].getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}
function Actions({ book, state, toggle }) {
  return (
    <div className="inkActions">
      {[
        ["saved", Bookmark, "Save", "Saved"],
        ["done", Check, "Mark read", "Read"],
      ].map(([key, Icon, off, on]) => {
        const active = !!state[book.id]?.[key];
        return (
          <button
            key={key}
            aria-label={off + " · " + book.title}
            title={active ? (key === "done" ? "Mark unread" : "Unsave") : off}
            aria-pressed={active}
            onClick={() => toggle(book.id, key)}
          >
            <Icon />
            {active ? on : off}
          </button>
        );
      })}
    </div>
  );
}
function Art({ book }) {
  const h = heroes[book.hero];
  return (
    <div className="inkArt">
      <img className={"f" + h.id} src={portrait(h)} alt="" />
      <b>{book.year}</b>
      <span>{h.name}</span>
    </div>
  );
}
const clean = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
export default function Comics({ id }) {
  const [state, set] = useState(() => read("localStorage", shelfKey, {}));
  const [warning, warn] = useState(false);
  const [view, update] = useState(() => ({
    ...initial,
    ...read("sessionStorage", "marvel.comicView", {}),
  }));
  const { q, hero, era, sort, tab, path } = view;
  useEffect(() => {
    function sync(e) {
      if (!e.key || e.key === shelfKey) set(read("localStorage", shelfKey, {}));
    }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  function toggle(n, k) {
    const next = { ...state, [n]: { ...state[n], [k]: !state[n]?.[k] } };
    set(next);
    try {
      localStorage.setItem(shelfKey, JSON.stringify(next));
      warn(false);
    } catch {
      warn(true);
    }
  }
  function change(patch) {
    const next = { ...view, ...patch };
    update(next);
    try {
      sessionStorage.setItem("marvel.comicView", JSON.stringify(next));
    } catch {}
  }
  const props = { state, toggle };
  const selected = paths.find(([name]) => name === path);
  const pool = selected ? selected[1].map(findBook) : books;
  const list = pool.filter((b) => {
    const h = heroes[b.hero];
    return (
      (!hero || h.name === hero) &&
      (!era || String(Math.floor(b.year / 10) * 10) === era) &&
      (tab === "All" ||
        (tab === "Saved"
          ? state[b.id]?.saved
          : tab === "Read"
            ? state[b.id]?.done
            : !state[b.id]?.done)) &&
      [b.title, b.start, h.name, h.real, String(b.year)].some((t) =>
        clean(t).includes(clean(q)),
      )
    );
  });
  if (!selected)
    list.sort((a, b) =>
      sort === "Title"
        ? a.title.localeCompare(b.title)
        : sort === "Oldest"
          ? a.year - b.year
          : b.year - a.year,
    );
  const alert = warning && (
    <p role="alert">
      Storage unavailable. Changes only last until you leave this page.
    </p>
  );
  if (id) {
    const b = findBook(id);
    if (!b) return <a href="#Comics">Return to the comics library</a>;
    const h = heroes[b.hero],
      seq =
        selected && pool.includes(b)
          ? pool
          : books.filter((x) => x.hero === b.hero);
    const next = seq[seq.indexOf(b) + 1];
    return (
      <div className="ink">
        <a href="#Comics" className="eyebrow">
          ← Comics library
        </a>
        <h1 className="srOnly">Comic reading guide</h1>
        <div className="folio">
          <Art book={b} />
          <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <small>Reading guide / {b.year}</small>
            <h2>{b.title}</h2>
            <a href={"#character/" + h.id}>
              {h.name} · Character profile <ArrowUpRight />
            </a>
            <p>{b.intro}</p>
            <div className="issue">
              <small>Start with</small>
              <h3>{b.start}</h3>
              <a
                target="_blank"
                rel="noreferrer"
                href={
                  "https://www.marvel.com/search?limit=20&query=" +
                  encodeURIComponent(b.start + " " + b.year)
                }
              >
                Search Marvel <ArrowUpRight />
              </a>
            </div>
            <Actions book={b} {...props} />
            {alert}
            {next && (
              <a className="btn" href={"#Comics/" + next.id}>
                Next guide · {next.title}
                <ArrowRight />
              </a>
            )}
          </motion.section>
        </div>
        <h3>More to explore</h3>
        <div className="inkLinks">
          {books
            .filter(
              (x) =>
                x !== b &&
                (x.hero === b.hero ||
                  paths.some(
                    ([, ids]) => ids.includes(b.id) && ids.includes(x.id),
                  )),
            )
            .map((x) => (
              <a key={x.id} href={"#Comics/" + x.id}>
                {x.title}
                <ArrowRight />
              </a>
            ))}
        </div>
      </div>
    );
  }
  const count = books.filter((b) => state[b.id]?.done).length;
  return (
    <div className="ink">
      <section className="printHead">
        <small>Marvel Archives　 /　 Reading room</small>
        <h1>
          Comic <em>Library</em>
        </h1>
        <p>
          {books.length} story guides · {heroes.length} characters · {count}{" "}
          read
        </p>
        <progress aria-label="Stories read" value={count} max={books.length} />
      </section>
      <div className="inkPaths">
        <BookOpen />
        {[["All paths"], ...paths].map(([name], i) => (
          <button
            key={name}
            aria-pressed={path === (i ? name : "")}
            onClick={() => change({ ...initial, path: i ? name : "" })}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="categories">
        {["All", "Saved", "Unread", "Read"].map((t) => (
          <button
            key={t}
            aria-pressed={tab === t}
            onClick={() => change({ tab: t })}
          >
            {t}
          </button>
        ))}
        <small aria-live="polite">{list.length} guides</small>
      </div>
      <div className="tools filters">
        <Query
          q={q}
          setQ={(q) => change({ q })}
          placeholder="Title, issue or character"
        />
        <select
          aria-label="Character"
          value={hero}
          onChange={(e) => change({ hero: e.target.value })}
        >
          <option value="">All characters</option>
          {heroes
            .map((h) => h.name)
            .sort()
            .map((name) => (
              <option key={name}>{name}</option>
            ))}
        </select>
        <select
          aria-label="Decade"
          value={era}
          onChange={(e) => change({ era: e.target.value })}
        >
          <option value="">All decades</option>
          {[1960, 1970, 1980, 1990, 2000, 2010, 2020].map((y) => (
            <option key={y} value={y}>
              {y}s
            </option>
          ))}
        </select>
        {!selected && (
          <select
            aria-label="Sort"
            value={sort}
            onChange={(e) => change({ sort: e.target.value })}
          >
            {["Title", "Oldest", "Newest"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        )}
        <button className="btn" onClick={() => change(initial)}>
          Reset
        </button>
      </div>
      {selected && <p>Suggested reading order · {path}</p>}
      {alert}
      {!list.length && (
        <p>
          {tab === "Saved"
            ? "Save a guide to add it to this shelf. Try resetting filters to see more."
            : "No matching guides. Reset the filters to browse all stories."}
        </p>
      )}
      <h2 className="srOnly">Reading guides</h2>
      <div className="shelves">
        {list.map((b) => (
          <article key={b.id}>
            <a href={"#Comics/" + b.id}>
              <Art book={b} />
              <h3>{b.title}</h3>
              <p>{b.start}</p>
            </a>
            <Actions book={b} {...props} />
          </article>
        ))}
      </div>
    </div>
  );
}
