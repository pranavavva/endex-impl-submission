import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Nav from "./Nav.jsx";
import CustomerPage from "./CustomerPage.jsx";
import DriverPage from "./DriverPage.jsx";
import RestaurantPage from "./RestaurantPage.jsx";

ReactDOM.createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <Nav />
    <Routes>
      <Route path="/" element={<Navigate to="/customer" replace />} />
      <Route path="/customer" element={<CustomerPage />} />
      <Route path="/driver" element={<DriverPage />} />
      <Route path="/restaurant" element={<RestaurantPage />} />
    </Routes>
  </BrowserRouter>
);
