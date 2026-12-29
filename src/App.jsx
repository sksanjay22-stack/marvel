import { lazy, Suspense } from "react";
const Knowledge = lazy(() => import("./Knowledge"));
const Multiverse = lazy(() => import("./Multiverse"));
const Comics = lazy(() => import("./Comics"));
const Headquarters = lazy(() => import("./Headquarters"));
import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { motion, MotionConfig } from "framer-motion";
import {
  Menu,
  X,
  Bookmark,
  ArrowRight,
  ArrowUpRight,
  ArrowUp,
  ChevronsDown,
  Orbit,
  Users,
  Pause,
  Play,
} from "lucide-react";
import { HeroCard } from "./HeroCard";
const archivePart = (name) =>
  lazy(() => import("./Archive").then((m) => ({ default: m[name] })));
const Archive = archivePart("Archive"),
  Compare = archivePart("Compare"),
  Record = archivePart("Record");
import { heroes, film } from "./catalog";
const links = [
  "Home",
  "Characters",
  "Movies",
  "Comics",
  "Avengers",
  "Multiverse",
  "Knowledge",
];
const logo = (
  <a className="logo" href="#Home">
    <b>MARVEL</b> ARCHIVES
  </a>
);
function readSaved() {
  try {
    const ids = JSON.parse(localStorage.getItem("marvel.saved"));
    if (Array.isArray(ids))
      return [
        ...new Set(
          ids.map(Number).filter((id) => Number.isInteger(id) && heroes[id]),
        ),
      ];
  } catch {}
  return [];
}
export default function App() {
  const { page = "Home", id } = useParams();
  const navigate = useNavigate();
  const route = page + "/" + (id ?? "");
  const [open, menu] = useState(false),
    [saved, save] = useState(readSaved),
    [paused, pause] = useState(false);

  const home = page === "Home" || page === "Universe";
  useEffect(() => {
    function sync(e) {
      if (e.key === "marvel.saved" || e.key === null) save(readSaved());
    }
    window.addEventListener("storage", sync);
    function escape(e) {
      if (e.key === "Escape" && document.querySelector("nav.open")) {
        menu(false);
        document.querySelector(".menu").focus();
      }
    }
    window.addEventListener("keydown", escape);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("keydown", escape);
    };
  }, []);
  useEffect(() => {
    menu(false);
    const title =
      page === "film"
        ? film(id)?.name
        : page === "character"
          ? heroes.find((h) => String(h.id) === id)?.name
          : page;
    document.title = home
      ? "Marvel Archives — Enter the Multiverse"
      : (title || "Archive") + " | Marvel Archives";
    document.getElementById("content")?.focus({ preventScroll: true });
    if (page === "Universe")
      document.getElementById("Universe").scrollIntoView();
    else window.scrollTo({ top: 0, behavior: "instant" });
  }, [route, page]);
  function toggle(n) {
    const next = saved.includes(n)
      ? saved.filter((i) => i !== n)
      : [...saved, n];
    save(next);
    try {
      localStorage.setItem("marvel.saved", JSON.stringify(next));
    } catch {}
  }
  function random() {
    const pool = heroes.filter((h) => String(h.id) !== id);
    navigate("/character/" + pool[Math.floor(Math.random() * pool.length)].id);
  }
  const props = { page, id, saved, toggle, random };
  return (
    <MotionConfig reducedMotion="user">
      <button
        className="skip"
        onClick={() => {
          const main = document.getElementById("content");
          main.focus();
          main.scrollIntoView();
        }}
      >
        Skip to content
      </button>
      <header
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) menu(false);
        }}
        onClick={(e) => {
          if (e.target.closest("a")) menu(false);
        }}
      >
        {logo}
        <a
          aria-current={page === "Favourites" ? "page" : undefined}
          className="fav"
          href="#Favourites"
          aria-label="Favourites"
        >
          <Bookmark size={18} />
          <span>Favourites</span>
          {saved.length || ""}
        </a>
        <button
          className="menu"
          aria-controls="navigation"
          aria-expanded={open}
          aria-label="Menu"
          onClick={() => {
            if (!open)
              requestAnimationFrame(() =>
                document.querySelector("nav.open a")?.focus(),
              );
            menu(!open);
          }}
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav
          aria-label="Primary"
          id="navigation"
          className={open ? "open" : ""}
        >
          {links.map((l) => (
            <a
              key={l}
              aria-current={
                (page === "character" || page === "Compare"
                  ? "Characters"
                  : page === "film"
                    ? "Movies"
                    : page) === l
                  ? "page"
                  : undefined
              }
              href={"#" + l}
            >
              {l}
            </a>
          ))}
        </nav>
      </header>
      {home ? (
        <main id="content" tabIndex={-1}>
          <section id="Home" className="hero">
            <div className={paused ? "rift still" : "rift"} />
            <motion.div
              className="copy"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65 }}
            >
              <small>Earth 616 &nbsp; / &nbsp; Classified archive</small>
              <h1>
                Enter the
                <br />
                <em>Multiverse</em>
              </h1>
              <p>
                Trace the heroes, films and branching realities of the Marvel
                Cinematic Universe.
              </p>
              <div className="tools">
                <a className="btn red" href="#Multiverse/616">
                  <Orbit />
                  Explore multiverse
                </a>
                <a className="btn" href="#Characters">
                  <Users />
                  View heroes
                </a>
              </div>
            </motion.div>
            <div className="base">
              <button
                onClick={() =>
                  document.getElementById("featured").scrollIntoView()
                }
              >
                <ChevronsDown /> Scroll to discover
              </button>
              <button
                className="pause"
                aria-label={paused ? "Play background" : "Pause background"}
                onClick={() => pause(!paused)}
              >
                {paused ? <Play /> : <Pause />}
              </button>
            </div>
          </section>
          <section className="wrap" id="featured">
            <small>01 / Personnel files</small>
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="row"
            >
              <h2>Featured heroes</h2>
              <a href="#Characters">
                View all <ArrowRight />
              </a>
            </motion.div>
            <div className="grid">
              {[0, 1, 6, 9].map((i) => (
                <HeroCard
                  featured
                  key={i}
                  h={heroes[i]}
                  {...{ saved, toggle }}
                />
              ))}
            </div>
          </section>
          <section className="wrap" id="Universe">
            <small>02 / Discovery</small>
            <motion.h2
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              Across the universe
            </motion.h2>
            <a className="btn atlasEntry" href="#Multiverse">
              <Orbit />
              Open multiverse map
            </a>
            <div className="worlds">
              {[
                ["The Infinity Saga", "film/22", "b7"],
                ["Alternate realities", "film/28", "b14"],
                ["Hero comparison", "Compare", "b15"],
              ].map(([name, url, img]) => (
                <a
                  key={url}
                  href={"#" + url}
                  style={{
                    backgroundImage:
                      "linear-gradient(transparent,#060711ed),var(--" +
                      img +
                      ")",
                  }}
                >
                  {name}
                  <ArrowUpRight />
                </a>
              ))}
            </div>
          </section>
        </main>
      ) : (
        <main id="content" tabIndex={-1} key={route} className="wrap inner">
          <Suspense fallback={<p role="status">Loading archive…</p>}>
            {page === "Knowledge" ? (
              <Knowledge id={id} />
            ) : page === "Multiverse" ? (
              <Multiverse id={id} />
            ) : page === "Comics" ? (
              <Comics id={id} />
            ) : page === "Avengers" ? (
              <Headquarters {...props} />
            ) : ["character", "film"].includes(page) ? (
              <Record {...props} />
            ) : (
              <>
                {page !== "Movies" && <h1 className="sectionTitle">{page}</h1>}
                {page === "Compare" ? (
                  <Compare />
                ) : ["Movies", "Characters", "Favourites"].includes(page) ? (
                  <Archive {...props} />
                ) : (
                  <a href="#Home">Page unavailable · Return home</a>
                )}
              </>
            )}
          </Suspense>
        </main>
      )}
      <footer>
        {logo}
        <p>
          Independent fan archive. Marvel and its characters belong to their
          respective owners.
        </p>
        <button
          onClick={() => {
            document.getElementById("content").focus({ preventScroll: true });
            window.scrollTo(0, 0);
          }}
        >
          Back to top <ArrowUp />
        </button>
      </footer>
    </MotionConfig>
  );
}
