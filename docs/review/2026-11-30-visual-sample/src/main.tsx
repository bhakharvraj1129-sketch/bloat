// Entry point: the review page around the two-screen visual sample.
import { createRoot } from "react-dom/client";
import "./app.css";
import "./review.css";
import { Review } from "./review/Review";

const el = document.getElementById("sample-root");
if (el) createRoot(el).render(<Review />);
