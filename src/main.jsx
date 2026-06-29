import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import App from "./App.jsx";
import Simulator from "./Simulator.jsx";
import Community from "./Community.jsx";
import "./main.css"
ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/simulator" element={<Simulator />} />
        <Route path="/community" element={<Community />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>,
);
