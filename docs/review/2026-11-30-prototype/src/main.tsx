// Entry point of the prototype review page: mounts the settings bar, the device frame and the review panel.
import { createRoot } from "react-dom/client";
import "./proto.css";
import "./shell.css";
import { Shell } from "./shell/Shell";

const el = document.getElementById("stage-root");
if (el) createRoot(el).render(<Shell />);
