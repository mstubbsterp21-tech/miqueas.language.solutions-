import { createRoot } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import RequirePortalAuth from "../../src/components/RequirePortalAuth";
import "../../src/index.css";

createRoot(document.getElementById("root")).render(<MemoryRouter><RequirePortalAuth><p data-testid="private-content">Authorized synthetic test content</p></RequirePortalAuth></MemoryRouter>);
