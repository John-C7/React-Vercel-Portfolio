import { useCallback, useEffect, useState } from "react";
import { featured } from "./data/content";
import { caseById } from "./data/caseStudies";
import { useActiveSection, useCaseRoute, useTheme, useToast } from "./hooks/hooks";
import { useTerminalSession } from "./hooks/terminal";
import { useMotion } from "./motion/motion";
import { CaseStudy } from "./components/CaseStudy";
import { CommandPalette } from "./components/CommandPalette";
import { Contact, Footer } from "./components/Contact";
import { Flagship } from "./components/Flagship";
import { Header, SECTIONS } from "./components/Header";
import { Hero } from "./components/Hero";
import { More } from "./components/More";
import { Record, Skills } from "./components/Record";
import { Research } from "./components/Research";
import { TerminalDock } from "./components/Terminal";

const SECTION_IDS = SECTIONS.map((n) => n.id);
const isCase = (id) => Boolean(caseById[id]);

export default function App() {
  const [theme, toggleTheme] = useTheme();
  const [motion, toggleMotion] = useMotion();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [dockOpen, setDockOpen] = useState(false);
  const [filter, setFilter] = useState("all");
  const [caseId, openCase, closeCase] = useCaseRoute(isCase);
  const session = useTerminalSession({ onTheme: toggleTheme, onOpenCase: openCase, onFilter: setFilter });
  const [toastMsg, toast] = useToast();
  const active = useActiveSection(SECTION_IDS);

  const openPalette = useCallback(() => setPaletteOpen(true), []);
  const closePalette = useCallback(() => setPaletteOpen(false), []);
  const openDock = useCallback(() => setDockOpen(true), []);
  const closeDock = useCallback(() => setDockOpen(false), []);
  const toggleDock = useCallback(() => setDockOpen((o) => !o), []);
  const flipTheme = useCallback(() => toggleTheme(), [toggleTheme]);

  useEffect(() => {
    const onKey = (e) => {
      // A case study and the phone menu are modal and have their own keys.
      if (document.querySelector("dialog[open]")) return;
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      } else if (e.key === "/" && !typing) {
        e.preventDefault();
        setPaletteOpen(true);
      } else if (e.key === "`" && !typing && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        toggleDock();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggleDock]);

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header
        active={active}
        theme={theme}
        onToggleTheme={flipTheme}
        motion={motion}
        onToggleMotion={toggleMotion}
        onOpenPalette={openPalette}
        dockOpen={dockOpen}
        onToggleDock={toggleDock}
      />
      <main id="main" tabIndex={-1}>
        <Hero motion={motion} onOpenCase={openCase} />
        <section id="work" aria-labelledby="work-title">
          <div className="band band-short">
            <div className="wrap head">
              <h2 id="work-title">Systems I've built</h2>
              <p>
                Three flagships, each with its architecture, the decisions behind it and the numbers I can back up. Each one comes apart into its
                layers.
              </p>
            </div>
          </div>
          {featured.map((f) => (
            <Flagship key={f.id} f={f} motion={motion} onOpenCase={openCase} />
          ))}
        </section>
        <Research />
        <More filter={filter} onFilter={setFilter} motion={motion} />
        <Record />
        <Skills />
        <Contact motion={motion} toast={toast} />
      </main>
      <Footer />

      <TerminalDock session={session} open={dockOpen} onClose={closeDock} />
      <CommandPalette
        isOpen={paletteOpen}
        onClose={closePalette}
        onToggleTheme={toggleTheme}
        motion={motion}
        onToggleMotion={toggleMotion}
        onOpenTerminal={openDock}
        onOpenCase={openCase}
        onFilter={setFilter}
        toast={toast}
      />
      <CaseStudy study={caseId ? caseById[caseId] : null} onOpen={openCase} onClose={closeCase} />
      <div className={`toast${toastMsg ? " show" : ""}`} role="status" aria-live="polite">
        {toastMsg}
      </div>
    </>
  );
}
