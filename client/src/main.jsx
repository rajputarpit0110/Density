import "./lib/cleanUrl"; // must run before the router is created
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./lib/gsap";
import "./styles/index.css";
import App from "./App";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);
