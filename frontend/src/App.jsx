import { useCallback, useEffect, useState } from "react";
import { caseById } from "./data/caseStudies";
import { useComet, useCometChoice } from "./hooks/comet";
import { useCaseRoute, useTheme, useToast } from "./hooks/hooks";
import { useTerminalSession } from "./hooks/terminal";
import { goTo, useMotion } from "./motion/motion";
import { useKeepPlace } from "./motion/place";
import { CaseStudy } from "./components/CaseStudy";
import { CommandPalette } from "./components/CommandPalette";
import { Contact, Footer } from "./components/Contact";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { Record, Skills } from "./components/Record";
import { Research } from "./components/Research";
import { TerminalDock } from "./components/Terminal";
import { Work } from "./components/Work";

const isCase = (id) => Boolean(caseById[id]);

export default function App() {
  const [theme, toggleTheme] = useTheme();
  const [motion, toggleMotion] = useMotion();
  const [comet, toggleComet] = useCometChoice();
  useComet(motion && comet);
  useKeepPlace();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [dockOpen, setDockOpen] = useState(false);
  const [filter, setFilter] = useState("all");
  const [caseId, openCase, closeCase] = useCaseRoute(isCase);
  const [demo, setDemo] = useState({ id: null, n: 0 }); // which window to start, and how often it was asked for
  const startDemo = useCallback((id) => {
    setDockOpen(false); // it would cover the window
    setDemo((d) => ({ id, n: d.n + 1 }));
    goTo(`run-${id}`); // the window itself is still moving into place
  }, []);
  const session = useTerminalSession({ onTheme: toggleTheme, onOpenCase: openCase, onFilter: setFilter, onDemo: startDemo });
  const [toastMsg, toast] = useToast();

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
        theme={theme}
        onToggleTheme={flipTheme}
        motion={motion}
        onToggleMotion={toggleMotion}
        comet={comet}
        onToggleComet={toggleComet}
        onOpenPalette={openPalette}
        onOpenDock={openDock}
      />
      <main id="main" tabIndex={-1}>
        <Hero session={session} onOpenCase={openCase} />
        <Work motion={motion} demo={demo} onOpenCase={openCase} filter={filter} onFilter={setFilter} />
        <Research />
        <Record />
        <Skills />
        <Contact toast={toast} />
      </main>
      <Footer motion={motion} onToggleMotion={toggleMotion} />

      <TerminalDock session={session} open={dockOpen} onClose={closeDock} />
      <CommandPalette
        isOpen={paletteOpen}
        onClose={closePalette}
        onToggleTheme={toggleTheme}
        motion={motion}
        onToggleMotion={toggleMotion}
        comet={comet}
        onToggleComet={toggleComet}
        onOpenTerminal={openDock}
        onOpenCase={openCase}
        onFilter={setFilter}
        onDemo={startDemo}
        toast={toast}
      />
      <CaseStudy study={caseId ? caseById[caseId] : null} onOpen={openCase} onClose={closeCase} />
      <div className={`toast${toastMsg ? " show" : ""}`} role="status" aria-live="polite">
        {toastMsg}
      </div>
    </>
  );
}
