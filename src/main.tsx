import { createRoot } from "react-dom/client";
import { App } from "./App";
import "./styles/global.css";
import "./styles/fire-button.css";

createRoot(document.getElementById("root")!).render(<App />);
