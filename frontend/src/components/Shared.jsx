import { Icon } from "./Icon";

/** Tidies a string from the data for the page: no emoji, and commas where it uses dashes or dots. */
export const plain = (text) =>
  text
    .replace(/[\p{Extended_Pictographic}\uFE0F]/gu, "")
    .replace(/(\d{4}) — /g, "$1 to ")
    .replace(/ (?:—|·) /g, ", ")
    .trim();

export const capital = (text) => text[0].toUpperCase() + text.slice(1);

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
    <a key={l.href} className="btn btn-line" href={l.href} target="_blank" rel="noreferrer">
      <Icon name={l.kind === "github" ? "github" : l.kind === "paper" || /paper|abstract|proceed|pdf/i.test(l.label) ? "book" : "arrowUpRight"} />
      {l.label}
      {about && <span className="sr-only">, {about}</span>}
    </a>
  ));
}
