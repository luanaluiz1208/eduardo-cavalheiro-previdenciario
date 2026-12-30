import { renderToString } from "react-dom/server";
import { Router } from "wouter";
import App from "./App";
import { areas } from "./data/areas";
import { blogArticles } from "./data/blog";
import { absoluteSeoUrl, getSeoData, getStructuredData } from "./seoData";

export { absoluteSeoUrl, areas, blogArticles, getSeoData, getStructuredData };

export function renderRoute(path: string) {
  return renderToString(
    <Router ssrPath={path}>
      <App />
    </Router>,
  );
}
