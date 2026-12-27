import { pathOf } from "../places";
import { Icon } from "./Icon";

/** Tidies a string from the data for the page: no emoji, and commas where it uses dashes or dots. */
export const plain = (text) =>
  text
    .replace(/[\p{Extended_Pictographic}\uFE0F]/gu, "")
    .replace(/(\d{4}) — /g, "$1 to ")
    .replace(/ (?:—|·) /g, ", ")
    .trim();

export const capital = (text) => text[0].toUpperCase() + text.slice(1);

/** A section's path, its heading and a line or two. */
export function Head({ at, id, title, children }) {
  return (
    <div className="head">
      <p className="path">{pathOf(at)}</p>
      <h2 id={id}>{title}</h2>
      {children}
    </div>
  );
}

export function VisibilityBadge({ visibility }) {
  const isPrivate = visibility === "private";
  return (
    <span className="vis">
      <Icon name={isPrivate ? "lock" : "globe"} />
      {isPrivate ? "Private" : "Public repo"}
    </span>
  );
}

export function LinkButtons({ items, about }) {
  return items.map((l) => (
    <a key={l.href} className="btn btn-small" href={l.href} target="_blank" rel="noreferrer">
      <Icon name={l.kind === "github" ? "github" : l.kind === "paper" || /paper|abstract|proceed|pdf/i.test(l.label) ? "book" : "arrowUpRight"} />
      {l.label}
      {about && <span className="sr-only">, {about}</span>}
    </a>
  ));
}
