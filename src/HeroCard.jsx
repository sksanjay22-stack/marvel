import { Bookmark, ArrowRight } from "lucide-react";
import { portrait } from "./catalog";
export function HeroCard({ h, saved, toggle, featured = false }) {
  return (
    <article className={featured ? "card spotlight" : "card"}>
      <a href={"#character/" + h.id}>
        <img
          loading="lazy"
          className={"face f" + h.id}
          src={portrait(h)}
          alt=""
        />
        <div>
          <small>{h.real}</small>
          <h3>{h.name}</h3>
          {!featured && (
            <span className="role">
              {h.role} / {h.group}
            </span>
          )}
          {featured && (
            <>
              <p>{h.origin}</p>
              <span>
                Open file <ArrowRight size={16} />
              </span>
            </>
          )}
        </div>
      </a>
      <button
        className="save"
        title={
          saved.includes(h.id) ? "Remove from favourites" : "Save to favourites"
        }
        aria-label={"Favourite " + h.name}
        aria-pressed={saved.includes(h.id)}
        onClick={() => toggle(h.id)}
      >
        <Bookmark
          size={18}
          fill={saved.includes(h.id) ? "currentColor" : "none"}
        />
      </button>
    </article>
  );
}
