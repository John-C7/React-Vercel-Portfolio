import { render } from "preact";
import "./styles/base.css";
import "./styles/page.css";
import "./styles/flagship.css";
import "./styles/overlays.css";
import App from "./App";

// Preact's own render, not createRoot: it takes over the words already in the page (see site/plugin.js)
// instead of clearing them first.
render(<App />, document.getElementById("root"));
