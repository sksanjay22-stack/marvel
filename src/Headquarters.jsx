import { useState } from "react";
import { motion } from "framer-motion";
import {
  Users,
  Swords,
  Clock,
  Radar,
  ArrowUpRight,
  Crosshair,
} from "lucide-react";
import { heroes, film, poster, portrait, match } from "./catalog";
import { Query, HeroCard } from "./Archive";
import data from "./data/headquarters.json";
import "./headquarters.css";

const tabs = [
  ["teams", "Team explorer", Users],
  ["battles", "Legendary battles", Swords],
  ["events", "Timeline", Clock],
  ["missions", "Mission control", Radar],
];
const roster = heroes.filter((h) => h.position);
const formations = [
  [
    "All members",
    "MCU",
    "Core Avengers and later recruits across the Infinity Saga.",
    roster.map((h) => h.id),
  ],
  ...data.teams,
];
function Team({ saved, toggle, index }) {
  const [selection, choose] = useState(index),
    [q, setQ] = useState("");
  const [, year, summary, ids] = formations[selection];
  const results = ids
    .map((i) => heroes[i])
    .filter((h) => match(q, h.name, h.real, h.position, h.powers));
  return (
    <>
      <div className="hqfilters">
        <Query q={q} setQ={setQ} placeholder="Search Avengers or roles" />
        <select
          aria-label="Team lineup"
          value={selection}
          onChange={(e) => choose(Number(e.target.value))}
        >
          {formations.map(([name], i) => (
            <option key={name} value={i}>
              {name}
            </option>
          ))}
        </select>
      </div>
      <p className="brief">
        <strong>{year}</strong> {summary}
      </p>
      <small aria-live="polite">
        {results.length} / {ids.length} personnel files
      </small>
      <h2 className="srOnly">Team members</h2>
      <div className="grid roster">
        {results.map((h) => (
          <HeroCard key={h.id} {...{ h, saved, toggle }} />
        ))}
      </div>
      {!results.length && (
        <button
          className="btn"
          onClick={() => {
            setQ("");
            choose(0);
          }}
        >
          No matches · Reset search
        </button>
      )}
    </>
  );
}
function Participants({ ids }) {
  return (
    <div className="agents">
      {ids.map((i) => (
        <a key={i} href={"#character/" + i}>
          <img className={"f" + i} src={portrait(heroes[i])} alt="" />
          {heroes[i].name}
        </a>
      ))}
    </div>
  );
}
function Files({ tab, index }) {
  const [selected, select] = useState(index),
    [level, filter] = useState("All threats");
  const missions = tab === "missions",
    timeline = tab === "events";
  const rows = data[tab],
    [title, tag, body, outcome, ref, ids] = rows[selected];
  const target = timeline ? data[outcome][ref] : null;
  const movie = tab === "battles" ? film(ref) : null;
  return (
    <>
      {missions && (
        <div className="hqfilters">
          <small>Fictional training scenarios</small>
          <select
            aria-label="Threat classification"
            value={level}
            onChange={(e) => {
              const value = e.target.value;
              filter(value);
              select(
                value === "All threats"
                  ? 0
                  : rows.findIndex((r) => r[1] === value),
              );
            }}
          >
            {["All threats", ...new Set(rows.map((r) => r[1]))].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </div>
      )}
      <div className="files">
        <div className={timeline ? "rail history" : "rail"}>
          {rows.map(([name, label], i) =>
            level === "All threats" || level === label ? (
              <button
                key={i}
                aria-pressed={selected === i}
                onClick={() => select(i)}
              >
                <small>{timeline ? name : label}</small>
                {timeline ? label : name}
              </button>
            ) : null,
          )}
        </div>
        <motion.article
          key={selected}
          className="report"
          aria-live="polite"
          initial={{ opacity: 0.4, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {movie && (
            <a href={"#film/" + movie.id} className="evidence">
              <img src={poster(movie)} alt={movie.name} />
            </a>
          )}
          <small>
            {missions
              ? "Threat / " + tag
              : timeline
                ? "Archive / " + title
                : "Battle report / " + tag}
          </small>
          <h2>{timeline ? tag : title}</h2>
          <p>{body}</p>
          {timeline ? (
            <a
              className="btn"
              href={
                "#Avengers/" +
                outcome +
                "-" +
                (outcome === "teams" ? ref + 1 : ref)
              }
            >
              Explore {target[0]} <ArrowUpRight />
            </a>
          ) : (
            <>
              <small>{missions ? "Situation" : "Consequences"}</small>
              <p>{outcome}</p>
              {missions && (
                <>
                  <small>Objective</small>
                  <p>{ref}</p>
                </>
              )}
              {movie && (
                <a className="sourcefilm" href={"#film/" + movie.id}>
                  {movie.name}
                  <ArrowUpRight />
                </a>
              )}
              <small>
                {missions ? "Assigned team" : "Selected participants"}
              </small>
              <Participants ids={ids} />
            </>
          )}
        </motion.article>
      </div>
    </>
  );
}
export default function Headquarters({ id = "", saved, toggle }) {
  const [key, n] = id.split("-"),
    tab = tabs.some((t) => t[0] === key) ? key : "teams";
  const rows = tab === "teams" ? formations : data[tab];
  const index = Number.isInteger(+n) && rows[+n] ? +n : 0;
  return (
    <div className="hq">
      <section className="command">
        <small>
          <Crosshair /> Avengers Initiative　 /　 MCU
        </small>
        <h1>
          Avengers
          <br />
          <span>Headquarters</span>
        </h1>
        <div className="telemetry">
          {" "}
          <i /> Archive online　 /　 {roster.length} operatives
        </div>
      </section>
      <div className="hqnav">
        {tabs.map(([k, label, Icon]) => (
          <a
            href={"#Avengers/" + k}
            key={k}
            aria-current={tab === k ? "page" : undefined}
          >
            <Icon />
            {label}
          </a>
        ))}
      </div>
      {tab === "teams" ? (
        <Team {...{ saved, toggle, index }} />
      ) : (
        <Files {...{ tab, index }} />
      )}
    </div>
  );
}
