import { createRoot } from "react-dom/client";
import "./app.css";
import "./review/review.css";
import { Review } from "./review/Review";

createRoot(document.getElementById("proto-root")!).render(<Review />);
