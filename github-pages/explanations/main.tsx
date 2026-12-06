import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import ExplanationPage from "../../app/explanations/page";
import "../../app/globals.css";

const root = document.getElementById("root");
if (!root) throw new Error("The application root element was not found.");
createRoot(root).render(<StrictMode><ExplanationPage /></StrictMode>);
