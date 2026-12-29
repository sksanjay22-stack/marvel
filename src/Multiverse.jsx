import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, GitCompare, Orbit, Shuffle } from "lucide-react";
import worlds from "./data/worlds.json";
import { heroes, film, poster } from "./catalog";
import "./multiverse.css";

function Chart({ world, visible }) {
  return (
    <div className="starfield" aria-label="Reality map">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {[12, 24, 38, 49].map((r) => (
          <circle key={r} cx="46" cy="46" r={r} />
        ))}
        {visible.flatMap((a) =>
          a.links.map((n) => {
            const b = worlds[n];
            if (!visible.includes(b) || a.x > b.x) return null;
            return (
              <path
                key={a.id + b.id}
                className={a === world || b === world ? "lit" : ""}
                d={`M${a.x} ${a.y} Q${(a.x + b.x) / 2} ${(a.y + b.y) / 2 - 12} ${b.x} ${b.y}`}
              />
            );
          }),
        )}
      </svg>
      {visible.map((w) => (
        <a
          key={w.id}
          style={{ left: w.x + "%", top: w.y + "%", "--tone": w.color }}
          aria-current={w === world ? "location" : undefined}
          href={"#Multiverse/" + w.id}
        >
          <i />
          {w.name}
        </a>
      ))}
      <small>Lines show story connections</small>
    </div>
  );
}
function Report({ w }) {
  return (
    <motion.section
      className="reality"
      style={{ "--tone": w.color }}
      initial={{ opacity: 0.5 }}
      animate={{ opacity: 1 }}
    >
      <small>
        {w.type}　 /　 {w.title}
      </small>
      <h2>{w.name}</h2>
      <p>{w.text}</p>
      <strong>What sets it apart</strong>
      <p>{w.rule}</p>
      <details>
        <summary>Reveal a key scene · spoilers</summary>
        <p>{w.moment}</p>
      </details>
      {w.people.length > 0 && (
        <div className="crossings">
          {w.people.map((i) => (
            <a key={i} href={"#character/" + i}>
              {heroes[i].name}
              <ArrowUpRight />
            </a>
          ))}
        </div>
      )}
    </motion.section>
  );
}
export default function Multiverse({ id }) {
  const [first, choose] = useState(id);
  const w = worlds.find((x) => x.id === first) || worlds[0];
  const [filter, set] = useState("All");
  const [other, compare] = useState("");
  const visible = worlds.filter((x) => filter === "All" || x.type === filter);
  const second = worlds.find((x) => x.id === other);
  const pool = worlds.filter((x) => x !== w);
  return (
    <div className="atlas" style={{ "--accent": w.color }}>
      <div className="atlasTitle">
        <div>
          <small>
            <Orbit /> 07　 /　 MCU reality atlas
          </small>
          <h1 className="sectionTitle">Multiverse Explorer</h1>
        </div>
        <a href="#Universe">
          Universe highlights <ArrowUpRight />
        </a>
      </div>
      <div className="atlasBar">
        {["All", "Earth", "Dimension", "Realm"].map((t) => (
          <button
            key={t}
            aria-pressed={!second && filter === t}
            onClick={() => {
              compare("");
              set(t);
            }}
          >
            {t === "All" ? "All locations" : t + "s"}
          </button>
        ))}
        <button
          className="swap"
          aria-pressed={!!second}
          onClick={() => {
            if (second) location.hash = "Multiverse/" + w.id;
            compare(second ? "" : pool[0].id);
          }}
        >
          <GitCompare />
          {second ? "Show map" : "Compare"}
        </button>
        <button
          onClick={() => {
            location.hash =
              "Multiverse/" + pool[Math.floor(Math.random() * pool.length)].id;
          }}
        >
          <Shuffle />
          Surprise me
        </button>
      </div>
      {second ? (
        <div className="twins">
          {[w, second].map((item, i) => (
            <div key={i}>
              <select
                aria-label={"Location " + (i + 1)}
                value={item.id}
                onChange={(e) =>
                  i ? compare(e.target.value) : choose(e.target.value)
                }
              >
                {worlds.map((x) => (
                  <option
                    key={x.id}
                    value={x.id}
                    disabled={x === (i ? w : second)}
                  >
                    {x.name}
                  </option>
                ))}
              </select>
              <Report key={item.id} w={item} />
            </div>
          ))}
        </div>
      ) : (
        <div className="mapGrid">
          <Chart world={w} visible={visible} />
          {visible.includes(w) ? (
            <Report w={w} />
          ) : (
            <div className="reality">
              <small>Choose a location</small>
              {visible.map((x) => (
                <a className="btn" key={x.id} href={"#Multiverse/" + x.id}>
                  {x.name}
                  <ArrowUpRight />
                </a>
              ))}
            </div>
          )}
        </div>
      )}
      {(second || visible.includes(w)) && (
        <>
          <h3>Film connections</h3>
          <div className="screenLinks">
            {[...new Set([...w.films, ...(second?.films || [])])].map((i) => (
              <a key={i} href={"#film/" + i}>
                <img src={poster(film(i))} alt="" />
                <div>
                  <small>
                    {[w, second]
                      .filter((x) => x?.films.includes(i))
                      .map((x) => x.name)
                      .join(" / ")}
                  </small>
                  <br />
                  {film(i).name}
                </div>
              </a>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
