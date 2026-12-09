import { renderToString } from "react-dom/server";
import App from "./App.jsx";
import { ROUTES, NOT_FOUND } from "./routes.jsx";

export function render(path) {
  return renderToString(<App path={path} />);
}

export const PAGES = [
  ...Object.entries(ROUTES).map(([path, r]) => ({ path, title: r.title, description: r.description })),
  { path: "/404", title: NOT_FOUND.title, description: NOT_FOUND.description, notFound: true },
];
