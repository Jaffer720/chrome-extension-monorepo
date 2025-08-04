import { createRoot } from "react-dom/client";
import App from "./App";
import '../background';
import '../content';

const root = document.getElementById("root")!;
createRoot(root).render(<App />);
