import { memo, useState } from "react";
import { links, profile } from "../data/content";
import { copyText } from "../hooks/hooks";
import { Icon } from "./Icon";
import { Head } from "./Shared";

const PLACES = [
  ["github", "GitHub"],
  ["linkedin", "LinkedIn"],
  ["leetcode", "LeetCode"],
  ["kaggle", "Kaggle"],
  ["codepen", "CodePen"],
];
const address = (url) => url.replace(/^https:\/\/(www\.)?|\/$/g, "");

export const Contact = memo(function Contact({ toast }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    if (!(await copyText(profile.email))) return;
    setCopied(true);
    toast("Email address copied");
    setTimeout(() => setCopied(false), 1800);
  };
  const [user, host] = profile.email.split("@");
  return (
    <section id="contact" aria-labelledby="contact-title">
      <div className="wrap contact-in">
        <Head at="contact" id="contact-title" title="Let's build something solid">
          <p>Open to conversations about handwriting recognition, applied AI and well-built systems. The fastest way to reach me is email.</p>
        </Head>
        <div className="win">
          <div className="win-bar">
            <p className="win-path">
              <span>~/contact</span> <b aria-hidden="true">ls</b>
            </p>
            <button className="win-run" onClick={copy}>
              <Icon name={copied ? "check" : "copy"} /> {copied ? "Copied" : "Copy email"}
            </button>
          </div>
          <a className="email" href={`mailto:${profile.email}`}>
            {user}
            <wbr />@{host}
          </a>
          <ul className="socials">
            {PLACES.map(([name, label]) => (
              <li key={name}>
                <a href={links[name]} target="_blank" rel="noreferrer">
                  <Icon name={name} /> <b>{label}</b> <span>{address(links[name])}</span> <Icon name="arrowUpRight" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
});

export function Footer({ motion, onToggleMotion }) {
  return (
    <footer className="foot">
      <div className="wrap foot-in">
        <span>
          © {new Date().getFullYear()} {profile.name}, Bangalore
        </span>
        <span>Built with Preact and Vite</span>
        <span className="keys">
          Press <kbd>/</kbd> to jump, <kbd>`</kbd> for the terminal
        </span>
        <button onClick={onToggleMotion} aria-pressed={motion}>
          <Icon name={motion ? "motion" : "still"} /> Motion <span aria-hidden="true">{motion ? "on" : "off"}</span>
        </button>
      </div>
    </footer>
  );
}
