import { memo, useRef, useState } from "react";
import { links, profile } from "../data/content";
import { copyText, useNear } from "../hooks/hooks";
import { Trio } from "./Hero";
import { Icon } from "./Icon";

const SOCIALS = [
  ["github", "GitHub"],
  ["linkedin", "LinkedIn"],
  ["leetcode", "LeetCode"],
  ["kaggle", "Kaggle"],
  ["codepen", "CodePen"],
];

export const Contact = memo(function Contact({ motion, toast }) {
  const [copied, setCopied] = useState(false);
  const trio = useRef(null);
  const near = useNear(trio);
  const copy = async () => {
    if (!(await copyText(profile.email))) return;
    setCopied(true);
    toast("Email address copied");
    setTimeout(() => setCopied(false), 1800);
  };
  const [user, host] = profile.email.split("@");
  return (
    <section className="contact f-yellow" id="contact" aria-labelledby="contact-title">
      <div className="wrap contact-in">
        <h2 id="contact-title">Let's build something solid</h2>
        <p>Open to conversations about handwriting recognition, applied AI and well-built systems. The fastest way to reach me is email.</p>
        <div className="email">
          <a href={`mailto:${profile.email}`}>
            {user}
            <wbr />@{host}
          </a>
          <button className="btn" onClick={copy}>
            <Icon name={copied ? "check" : "copy"} /> {copied ? "Copied" : "Copy"}
            <span className="sr-only"> email address</span>
          </button>
        </div>
        <ul className="socials">
          {SOCIALS.map(([name, label]) => (
            <li key={name}>
              <a href={links[name]} target="_blank" rel="noreferrer">
                <Icon name={name} /> {label}
              </a>
            </li>
          ))}
        </ul>
        <div className="contact-trio" ref={trio}>
          {near && <Trio key={motion ? "moving" : "still"} motion={motion} arrive />}
        </div>
      </div>
    </section>
  );
});

export function Footer() {
  return (
    <footer className="foot">
      <div className="wrap foot-in">
        <span>
          © {new Date().getFullYear()} {profile.name}, Bangalore
        </span>
        <span>Built with Preact and Vite</span>
        <span className="keys">
          Press <kbd>/</kbd> to search
        </span>
      </div>
    </footer>
  );
}
