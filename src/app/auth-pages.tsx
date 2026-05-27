"use client";

import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Signup from "../../frontend/src/Signup.jsx";
import Login from "../../frontend/src/pages/Login.jsx";

export function AuthPages() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />
        <Route path="*" element={<Navigate to="/signup" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
