import { createRoot } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import Login from "../../src/pages/Login";
import "../../src/index.css";

createRoot(document.getElementById("root")).render(<MemoryRouter><Login palette={{ burgundy: "#721100", gold: "#dd7d00", charcoal: "#464747", white: "#ffffff", border: "#d1c6bc", body: "#444444" }} /></MemoryRouter>);
