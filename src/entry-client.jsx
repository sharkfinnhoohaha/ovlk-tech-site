import { hydrateRoot, createRoot } from "react-dom/client";
import App from "./App.jsx";
import { normalizePath } from "./router.jsx";
import "./styles/index.css";

window.__ovlk = true; // tells the head script the app loaded

// iOS only applies :active styles when a touch listener exists
document.addEventListener("touchstart", () => {}, { passive: true });

const container = document.getElementById("root");
const path = normalizePath(window.location.pathname);

if (container.hasChildNodes()) {
  hydrateRoot(container, <App path={path} />);
} else {
  createRoot(container).render(<App path={path} />);
}
