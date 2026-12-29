import { HashRouter, Routes, Route } from "react-router-dom";
import React from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/barlow-condensed/latin-700.css";
import "@fontsource/barlow-condensed/latin-800.css";
import "@fontsource-variable/inter";
import "./styles.css";
import App from "./App";
createRoot(document.getElementById("root")).render(
  <HashRouter>
    <Routes>
      <Route path="/:page?/:id?" element={<App />} />
      <Route path="*" element={<App />} />
    </Routes>
  </HashRouter>,
);
