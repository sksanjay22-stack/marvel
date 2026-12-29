import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  BookOpen,
  Gem,
  Brain,
  Check,
  RotateCcw,
} from "lucide-react";
import { guides, film, poster } from "./catalog";
import { Query } from "./Archive";
import "./knowledge.css";
const { hub, stones, quiz, links } = guides;
const key = "marvel.knowledge.best.v1";
function Topics() {
  const [q, set] = useState("");
  const results = hub
    .map(([title, text], i) => ({ title, text, i }))
    .filter(({ title, text, i }) =>
      [title, text, ...links[i].map((l) => l[0])]
        .join(" ")
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
    );
  return (
    <>
      <div className="tools">
        <Query q={q} setQ={set} placeholder="Search lore, people or films" />
        <small aria-live="polite">{results.length} guides</small>
        {q && (
          <button className="btn" onClick={() => set("")}>
            Clear
          </button>
        )}
      </div>
      <div className="lore">
        {results.map(({ title, text, i }) => (
          <details key={i}>
            <summary>
              <small>0{i + 1}</small>
              {title}
            </summary>
            <p>{text}</p>
            <div className="references">
              {links[i].map(([name, path]) => (
                <a key={path} href={"#" + path}>
                  {name}
                  <ArrowUpRight />
                </a>
              ))}
            </div>
          </details>
        ))}
      </div>
      {!results.length && <p>No matching guide. Try “Loki” or “time”.</p>}
    </>
  );
}
function Stones() {
  const [index, set] = useState(0);
  const [name, color, object, description, id] = stones[index];
  const m = film(id);
  return (
    <>
      <div className="gems">
        {stones.map(([title, tone], i) => (
          <button
            key={title}
            style={{ "--gem": tone }}
            aria-pressed={i === index}
            onClick={() => set(i)}
          >
            <i />
            {title}
          </button>
        ))}
      </div>
      <motion.div
        key={name}
        className="facet"
        style={{ "--gem": color }}
        initial={{ opacity: 0.5 }}
        animate={{ opacity: 1 }}
        aria-live="polite"
      >
        <div>
          <small>
            Stone 0{index + 1} / {object}
          </small>
          <h2>{name} Stone</h2>
          <p>{description}</p>
          <a href={"#film/" + id}>
            {m.name}
            <ArrowUpRight />
          </a>
        </div>
        <img src={poster(m)} alt={m.name} />
      </motion.div>
    </>
  );
}
function Quiz() {
  const [best, record] = useState(() => {
    try {
      return Number(localStorage.getItem(key)) || 0;
    } catch {
      return 0;
    }
  });
  const [answers, set] = useState([]),
    [step, next] = useState(0),
    [temporary, warn] = useState(false);
  const score = answers.filter((a, i) => a === quiz[i][2]).length;
  const finished = step === quiz.length;
  const [title, options, correct, why] = quiz[step] || [];
  const choice = answers[step],
    locked = choice !== undefined;
  const heading = useRef(null);
  useEffect(() => {
    if (step) heading.current?.focus();
  }, [step]);
  function answer(i) {
    if (locked) return;
    set([...answers, i]);
    const total = score + Number(i === correct);
    if (step === quiz.length - 1 && total > best) {
      record(total);
      try {
        localStorage.setItem(key, String(total));
      } catch {
        warn(true);
      }
    }
  }
  return (
    <div className="challenge">
      <h2 className="srOnly">Knowledge quiz</h2>
      <div className="scoreline">
        <small>
          {finished
            ? "Results"
            : "Question " + (step + 1) + " / " + quiz.length}
        </small>
        <strong>
          Score {score}　 Best {best}
        </strong>
      </div>
      <progress
        max={quiz.length}
        value={answers.length}
        aria-label="Quiz progress"
      />
      <h3 tabIndex={-1} ref={heading}>
        {finished ? score + " of " + quiz.length + " correct" : title}
      </h3>
      {temporary && (
        <p>Browser storage unavailable. This score is temporary.</p>
      )}
      {finished ? (
        <>
          {score === quiz.length ? (
            <p>Perfect score. You answered every question correctly.</p>
          ) : (
            <>
              <p>Review your missed questions</p>
              {quiz.map(([q, opts, c, reason], i) =>
                answers[i] === c ? null : (
                  <div className="correction" key={q}>
                    <strong>{q}</strong>
                    <p>
                      Your answer was {opts[answers[i]]}. Correct answer:{" "}
                      {opts[c]}. {reason}
                    </p>
                  </div>
                ),
              )}
            </>
          )}
          <button
            className="btn red"
            onClick={() => {
              set([]);
              next(0);
              heading.current?.focus();
            }}
          >
            <RotateCcw />
            Try again
          </button>
        </>
      ) : (
        <>
          {options.map((opt, i) => (
            <button
              className={
                "option " +
                (locked && i === correct
                  ? "right"
                  : choice === i
                    ? "wrong"
                    : "")
              }
              disabled={locked}
              key={opt}
              onClick={() => answer(i)}
            >
              <small>{"ABC"[i]}</small>
              {opt}
              {locked && i === correct && <Check />}
            </button>
          ))}
          {locked && (
            <>
              <p role="status">
                {choice === correct
                  ? "Correct."
                  : "The answer is " + options[correct] + "."}{" "}
                {why}
              </p>
              <button className="btn red" onClick={() => next(step + 1)}>
                {step + 1 === quiz.length ? "View results" : "Next question"}
              </button>
            </>
          )}
        </>
      )}
    </div>
  );
}
export default function Knowledge({ id }) {
  const tab = ["stones", "quiz"].includes(id) ? id : "guides";
  return (
    <div className="knowledge">
      <section className="study">
        <small>Marvel Archives　 /　 Field notes</small>
        <h1>
          Knowledge <em>Hub</em>
        </h1>
        <p>
          Explore the lore, trace the Stones or test your memory.
          <br />
          Includes story spoilers.
        </p>
      </section>
      <div className="studyNav">
        {[
          ["guides", "Lore guides", BookOpen],
          ["stones", "Infinity Stones", Gem],
          ["quiz", "Quiz", Brain],
        ].map(([value, label, Icon]) => (
          <a
            key={value}
            aria-current={tab === value ? "page" : undefined}
            href={"#Knowledge/" + value}
          >
            <Icon />
            {label}
          </a>
        ))}
      </div>
      {tab === "stones" ? <Stones /> : tab === "quiz" ? <Quiz /> : <Topics />}
    </div>
  );
}
