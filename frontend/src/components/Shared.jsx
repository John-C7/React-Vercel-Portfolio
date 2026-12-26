import { Icon } from "./Icon";

export function VisibilityBadge({ visibility }) {
  const isPrivate = visibility === "private";
  return (
    <span className={`vis ${isPrivate ? "vis-private" : "vis-public"}`}>
      <Icon name={isPrivate ? "lock" : "globe"} />
      {isPrivate ? "Private" : "Public repo"}
    </span>
  );
}

export function LinkButtons({ items }) {
  return items.map((l) => (
    <a key={l.href} className="btn btn-sm" href={l.href} target="_blank" rel="noreferrer">
      <Icon name={l.kind === "github" ? "github" : l.kind === "paper" ? "book" : "arrowUpRight"} />
      {l.label}
    </a>
  ));
}
