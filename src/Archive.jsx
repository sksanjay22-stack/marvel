import worlds from "./data/worlds.json";
import comics from "./data/comics.json";
import { motion } from "framer-motion";
import { useParams } from "react-router-dom";
import React, { useState } from "react";
import {
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Shuffle,
  GitCompare,
  Search,
  ArrowRight,
} from "lucide-react";
import {
  heroes,
  movies,
  portrait,
  poster,
  match,
  film,
  library,
} from "./catalog";
import { HeroCard } from "./HeroCard";
export { HeroCard };
export function FilmCard({ m }) {
  return (
    <a className="movie" href={"#film/" + m.id}>
      <img loading="lazy" src={poster(m)} alt="" />
      <small>
        {m.date.slice(0, 4)} · Phase {m.phase}
      </small>
      <h3>{m.name}</h3>
    </a>
  );
}
export function Query({ q, setQ, placeholder }) {
  return (
    <label>
      <Search size={18} />
      <input
        type="search"
        aria-label={placeholder}
        placeholder={placeholder}
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
    </label>
  );
}
function Choice({ options, value, onChange, title }) {
  return (
    <select
      aria-label={title}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      {options.map((x) => (
        <option key={x}>{x}</option>
      ))}
    </select>
  );
}
export function Archive({ page, saved, toggle }) {
  if (page !== "Movies")
    return <Collection fav={page === "Favourites"} {...{ saved, toggle }} />;
  return <FilmLibrary />;
}
const trackerKey = "marvel.movies.v1";
function readTracker() {
  try {
    const data = JSON.parse(localStorage.getItem(trackerKey));
    if (data && ["queue", "seen"].every((k) => Array.isArray(data[k])))
      return data;
  } catch {}
  return { queue: [], seen: [] };
}
function useTracker() {
  const [data, set] = useState(readTracker);
  const [warning, warn] = useState(false);
  React.useEffect(() => {
    function sync(e) {
      if (!e.key || e.key === trackerKey) set(readTracker());
    }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  function toggle(key, id) {
    const next = {
      ...data,
      [key]: data[key].includes(id)
        ? data[key].filter((n) => n !== id)
        : [...data[key], id],
    };
    set(next);
    try {
      localStorage.setItem(trackerKey, JSON.stringify(next));
      warn(false);
    } catch {
      warn(true);
    }
  }
  return { ...data, toggle, warning };
}
function FilmActions({ m, tracker, compact = false }) {
  return (
    <div className="filmActions">
      {[
        ["queue", Bookmark, "Watchlist", "On watchlist"],
        ["seen", Check, "Mark watched", "Watched"],
      ].map(([key, Icon, off, on]) => {
        const pressed = tracker[key].includes(m.id);
        const action = pressed
          ? key === "seen"
            ? "Mark unwatched"
            : "Remove from watchlist"
          : off;
        return (
          <button
            key={key}
            aria-label={action + " · " + m.name}
            title={action}
            aria-pressed={pressed}
            onClick={() => tracker.toggle(key, m.id)}
          >
            <Icon size={17} />
            {!compact && (pressed ? on : off)}
          </button>
        );
      })}
    </div>
  );
}
const defaults = {
  q: "",
  filter: "All films",
  order: "Release order",
  shelf: "Library",
};
function preferences() {
  try {
    return {
      ...defaults,
      ...JSON.parse(sessionStorage.getItem("marvel.filmView")),
    };
  } catch {
    return defaults;
  }
}
function FilmDetails({ m }) {
  const tracker = useTracker();
  const { order } = preferences();
  const sequence = library("", "All films", order);
  const index = sequence.indexOf(m);
  return (
    <>
      <FilmActions m={m} tracker={tracker} />
      {tracker.warning && (
        <p role="alert">
          Browser storage unavailable. Changes last on this screen only.
        </p>
      )}
      <div className="sequence">
        <small>
          {order} · {index + 1} / {sequence.length}
        </small>
        {[index - 1, index + 1].map(
          (i) =>
            sequence[i] && (
              <a key={i} href={"#film/" + sequence[i].id}>
                {i < index ? "Previous" : "Next"} · {sequence[i].name}
                <ArrowRight />
              </a>
            ),
        )}
      </div>
    </>
  );
}
function FilmLibrary() {
  const [view, set] = useState(preferences);
  const { q, filter, order, shelf } = view;
  const tracker = useTracker();
  const [slide, show] = useState(0);
  const feature = film([22, 19, 6][slide]);
  const backdrop = ["b15", "b7", "6"][slide];
  function change(update) {
    const next = { ...view, ...update };
    set(next);
    try {
      sessionStorage.setItem("marvel.filmView", JSON.stringify(next));
    } catch {}
  }
  const ordered = library(q, filter, order);
  const shelves = {
    Library: () => true,
    Watchlist: (m) => tracker.queue.includes(m.id),
    Watched: (m) => tracker.seen.includes(m.id),
    Unwatched: (m) => !tracker.seen.includes(m.id),
  };
  const list = ordered.filter(shelves[shelf] || shelves.Library);
  const next = list.find((m) => !tracker.seen.includes(m.id));
  const count = movies.filter(shelves.Watched).length;
  return (
    <div className="cinema">
      <section
        className="billboard"
        style={{
          "--art":
            "url(" +
            new URL(
              "./art/" + backdrop + (slide === 2 ? ".jpg" : ".webp"),
              document.baseURI,
            ).href +
            ")",
        }}
      >
        <small>Marvel Studios　 /　 Spotlight 0{slide + 1} — 03</small>
        <motion.div
          key={slide}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          aria-live="polite"
        >
          <h1>{feature.name}</h1>
          <p>{feature.synopsis}</p>
        </motion.div>
        <div className="showControls">
          <a className="btn red" href={"#film/" + feature.id}>
            Explore film <ArrowRight />
          </a>
          <FilmActions m={feature} tracker={tracker} compact />
          <button
            aria-label="Previous spotlight"
            onClick={() => show((slide + 2) % 3)}
          >
            <ChevronLeft />
          </button>
          <button
            aria-label="Next spotlight"
            onClick={() => show((slide + 1) % 3)}
          >
            <ChevronRight />
          </button>
        </div>
      </section>
      <div className="watchProgress">
        <div>
          <small>
            MCU collection　 {count} / {movies.length} watched
          </small>
          <progress
            aria-label="Films watched"
            max={movies.length}
            value={count}
          />
        </div>
        {next ? (
          <a href={"#film/" + next.id}>
            Next up · {next.name}
            <ArrowRight />
          </a>
        ) : count === movies.length ? (
          <strong>Collection complete</strong>
        ) : null}
      </div>
      {tracker.warning && (
        <p role="alert">
          Storage unavailable. Changes last on this screen only.
        </p>
      )}
      <div className="categories">
        {Object.keys(shelves).map((name) => (
          <button
            key={name}
            aria-pressed={shelf === name}
            onClick={() => change({ shelf: name })}
          >
            {name} ({movies.filter(shelves[name]).length})
          </button>
        ))}
      </div>
      <div className="tools filters">
        <Query
          q={q}
          setQ={(q) => change({ q })}
          placeholder="Title, character or year"
        />
        <Choice
          title="Filter"
          value={filter}
          onChange={(filter) => change({ filter })}
          options={[
            "All films",
            "Infinity Saga",
            "Multiverse Saga",
            ...Array.from({ length: 6 }, (_, i) => "Phase " + (i + 1)),
            "Avengers",
            "Multiverse",
          ]}
        />
        <Choice
          title="Order"
          value={order}
          onChange={(order) => change({ order })}
          options={["Release order", "Story order", "Newest first", "A–Z"]}
        />
        <button className="btn" onClick={() => change(defaults)}>
          Reset
        </button>
      </div>
      {order === "Story order" && (
        <p>
          Suggested story sequence. Overlapping events are approximate and
          alternate worlds appear last.
        </p>
      )}
      <small aria-live="polite">
        {list.length} films · {filter}
      </small>
      <h2 className="srOnly">Film collection</h2>
      <div className="grid posters">
        {list.map((m) => (
          <article key={m.id}>
            <FilmCard m={m} />
            <FilmActions m={m} tracker={tracker} compact />
          </article>
        ))}
      </div>
      {!list.length && (
        <p>
          {shelf === "Watchlist" && !tracker.queue.length
            ? "Use the bookmark on a poster to build your watchlist."
            : "No matching films. Reset the filters or try another title."}
        </p>
      )}
    </div>
  );
}
const stats = {
  powers: "Abilities",
  debut: "First comic appearance",
  teams: "Affiliations",
  ties: "Key relationships",
};
const teamsOf = (h) => h.teams.replaceAll(" (comics)", "").split(", ");
const teams = [
  "All teams",
  ...Array.from(
    new Set(heroes.flatMap((h) => [h.group, ...teamsOf(h)])),
  ).sort(),
];
const normalize = (value) => value.toLowerCase().replace(/[^a-z0-9]/g, "");
function Collection({ fav, saved, toggle }) {
  const [q, setQ] = useState(""),
    [team, setTeam] = useState(teams[0]),
    [role, setRole] = useState("All"),
    [order, setOrder] = useState("A–Z"),
    [pick, setPick] = useState(null);
  const list = heroes
    .filter(
      (h) =>
        (!fav || saved.includes(h.id)) &&
        (team === teams[0] || team === h.group || teamsOf(h).includes(team)) &&
        (role === "All" || role === h.role) &&
        [h.name, h.real, h.teams, h.powers, h.skills, h.alias].some(
          (v) => v && normalize(v).includes(normalize(q)),
        ),
    )
    .sort((a, b) => a.name.localeCompare(b.name) * (order === "A–Z" ? 1 : -1));
  function discover() {
    const pool = heroes.filter((h) => h.role === "Hero" && h.id !== pick?.id);
    setPick(pool[Math.floor(Math.random() * pool.length)]);
  }
  return (
    <>
      {!fav && (
        <section className="signal">
          <h2 className="srOnly">Character discovery</h2>
          <div aria-live="polite">
            <small>
              {pick
                ? "Field report / " + pick.real
                : "Field report / Random selection"}
            </small>
            <h3>{pick?.name || "Who will you discover?"}</h3>
            {pick && <p>{pick.origin}</p>}
            <div className="tools">
              <button className="btn red" onClick={discover}>
                <Shuffle />
                Discover a hero
              </button>
              {pick && (
                <a className="btn" href={"#character/" + pick.id}>
                  Open profile <ArrowRight />
                </a>
              )}
              <a className="btn" href="#Compare">
                <GitCompare />
                Compare
              </a>
            </div>
          </div>
          {pick && (
            <img
              className={"face f" + pick.id}
              src={portrait(pick)}
              alt={pick.name}
            />
          )}
        </section>
      )}
      <div className="categories">
        {["All", "Hero", "Villain", "Antihero"].map((r, i) => (
          <button key={r} aria-pressed={r === role} onClick={() => setRole(r)}>
            {["All", "Heroes", "Villains", "Antiheroes"][i]}
          </button>
        ))}
        <small aria-live="polite">{list.length} files</small>
      </div>
      <div className="tools filters">
        <Query {...{ q, setQ }} placeholder="Search names or abilities" />
        <Choice options={teams} title="Team" value={team} onChange={setTeam} />
        <Choice
          options={["A–Z", "Z–A"]}
          title="Alphabetical order"
          value={order}
          onChange={setOrder}
        />
        <button
          className="btn"
          onClick={() => {
            setQ("");
            setTeam(teams[0]);
            setOrder("A–Z");
            setRole("All");
          }}
        >
          Reset
        </button>
      </div>
      {fav && (
        <div className="tools">
          <a href="#Characters">
            Browse characters <ArrowRight />
          </a>
          <a href="#Compare">
            <GitCompare />
            Compare
          </a>
        </div>
      )}
      <h2 className="srOnly">Character results</h2>
      <div className="grid roster">
        {list.map((h) => (
          <HeroCard key={h.id} {...{ h, saved, toggle }} />
        ))}
      </div>
      {!list.length && (
        <p>
          {fav && !saved.length
            ? "Bookmark a character to save them here."
            : "No matching files. Reset filters to see the full list."}
        </p>
      )}
    </>
  );
}
export function Compare() {
  const { id } = useParams();
  const first = heroes.find((h) => String(h.id) === id) || heroes[0];
  const [pair, set] = useState([first, heroes.find((h) => h.id !== first.id)]);
  return (
    <>
      <p>
        Editorial estimates on a 1–10 scale, not official Marvel statistics.
        Ratings assume typical equipment and no temporary upgrades.
      </p>
      <div className="compare duel">
        {pair.map((h, i) => (
          <section key={i}>
            <select
              aria-label={"Hero " + (i + 1)}
              value={h.id}
              onChange={(e) =>
                set(
                  pair.map((v, j) =>
                    i === j
                      ? heroes.find((h) => h.id === Number(e.target.value))
                      : v,
                  ),
                )
              }
            >
              {heroes.map((v) => (
                <option key={v.id} disabled={v === pair[1 - i]} value={v.id}>
                  {v.name}
                </option>
              ))}
            </select>
            <a href={"#character/" + h.id}>
              <img className={"face f" + h.id} src={portrait(h)} alt={h.name} />
            </a>
            <small>{h.real}</small>
          </section>
        ))}
        {["Intelligence", "Strength", "Speed", "Durability"].map((k, i) => (
          <React.Fragment key={k}>
            <small className="axis">{k}</small>
            {pair.map((h) => (
              <div className="rating" key={h.id}>
                <b>{h.scores[i]} / 10</b>
                <div>
                  <motion.i
                    initial={false}
                    animate={{ width: h.scores[i] * 10 + "%" }}
                  />
                </div>
              </div>
            ))}
          </React.Fragment>
        ))}
        {Object.entries({
          powers: "Superpowers",
          skills: "Special abilities",
          ...Object.fromEntries(Object.entries(stats).slice(1)),
        }).map(([key, label]) => (
          <React.Fragment key={key}>
            <small className="axis">{label}</small>
            {pair.map((h) => (
              <p key={h.id}>{h[key]}</p>
            ))}
          </React.Fragment>
        ))}
      </div>
    </>
  );
}
export function Record({ page, id, saved, toggle, random }) {
  const isFilm = page === "film",
    x = isFilm ? film(id) : heroes.find((h) => String(h.id) === id);
  if (!x) return <a href="#Home">Return home</a>;
  return (
    <>
      <a className="eyebrow" href={isFilm ? "#Movies" : "#Characters"}>
        ← {isFilm ? "Movies" : "Characters"}
      </a>
      <h1 className="srOnly">
        {isFilm ? "Film dossier" : "Character dossier"}
      </h1>
      <div className="record">
        <img
          className={isFilm ? "" : "face f" + id}
          src={isFilm ? poster(x) : portrait(x)}
          alt={x.name}
        />
        <section>
          <small>
            {isFilm ? "Phase " + x.phase + " / US release " + x.date : x.real}
          </small>
          <h2>{x.name}</h2>
          {!isFilm && (
            <div className="role">
              {x.role} / {x.group} · MCU origin
            </div>
          )}
          <p>{x.synopsis || x.origin}</p>
          {isFilm ? (
            <>
              <FilmDetails m={x} />
              {worlds.some((w) => w.films.includes(x.id)) && (
                <>
                  <small>Multiverse locations</small>
                  <div className="tools">
                    {worlds
                      .filter((w) => w.films.includes(x.id))
                      .map((w) => (
                        <a
                          key={w.id}
                          className="btn"
                          href={"#Multiverse/" + w.id}
                        >
                          {w.name}
                          <ArrowRight />
                        </a>
                      ))}
                  </div>
                </>
              )}
              <small>Principal characters</small>
              <p>{x.cast}</p>
              <details>
                <summary>Reveal key events and credits</summary>
                <p>{x.event}</p>
                <small>After the film</small>
                <p>{x.credits}</p>
              </details>
              <div className="tools">
                {heroes
                  .filter((h) => h.films.includes(x.id))
                  .map((h) => (
                    <a className="btn" key={h.id} href={"#character/" + h.id}>
                      {h.name}
                      <ArrowRight />
                    </a>
                  ))}
              </div>
            </>
          ) : (
            <>
              <div className="tools">
                <button onClick={() => toggle(x.id)} className="btn red">
                  <Bookmark
                    fill={saved.includes(x.id) ? "currentColor" : "none"}
                  />
                  {saved.includes(x.id) ? "Saved" : "Favourite"}
                </button>
                <button className="btn" onClick={random}>
                  <Shuffle />
                  Discover another
                </button>
              </div>
              <a className="btn pairing" href={"#Compare/" + x.id}>
                <GitCompare />
                Compare {x.name}
              </a>
              {Object.entries({
                ...stats,
                ...(x.position
                  ? {
                      position: "Avengers position",
                      achievement: "Mission achievements",
                    }
                  : {}),
                skills: "Special abilities",
                strength: "Strengths",
                weakness: "Weaknesses",
                fact: "Archive note",
                arc: "Evolution · spoilers",
              }).map(([k, v]) => (
                <div key={k}>
                  <small>{v}</small>
                  <p>{x[k]}</p>
                </div>
              ))}
              {x.position && (
                <a className="btn" href="#Avengers">
                  Avengers HQ <ArrowRight />
                </a>
              )}
              <small>Comic reading list</small>
              {x.stories.map((story, i) => (
                <a
                  className="story"
                  key={story}
                  href={
                    "#Comics/" +
                    comics.books.find(
                      (b) => b.hero === x.id && b.title === story,
                    ).id
                  }
                >
                  0{i + 1}　{story}
                  <ArrowRight />
                </a>
              ))}
            </>
          )}
        </section>
      </div>
      <h2>{isFilm ? "Connected films" : "Selected MCU appearances"}</h2>
      <div className="grid posters">
        {(x.related || x.films).map((n) => (
          <FilmCard key={n} m={film(n)} />
        ))}
      </div>
    </>
  );
}
