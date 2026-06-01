import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { setAuthTokenGetter } from "@workspace/api-client-react";
import { registerServiceWorker } from "./lib/offlineDB";

setAuthTokenGetter(() => localStorage.getItem("gabon_auth_token"));
registerServiceWorker();

createRoot(document.getElementById("root")!).render(<App />);
