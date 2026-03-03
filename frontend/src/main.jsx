import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Nav from "./Nav.jsx";
import HomePage from "./HomePage.jsx";
import NumberPage from "./NumberPage.jsx";
import DbPage from "./DbPage.jsx";

ReactDOM.createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <Nav />
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/customer" element={<NumberPage role="Customer" />} />
      <Route path="/worker" element={<NumberPage role="Worker" />} />
      <Route path="/db" element={<DbPage />} />
    </Routes>
  </BrowserRouter>
);
