import { initShiprocket } from '@/lib/shiprocket-checkout';
import { initTracking } from "./lib/tracking";
import { createRoot } from "react-dom/client";
import { HelmetProvider } from "react-helmet-async";
import App from "./App.tsx";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <HelmetProvider>
    <App />
  </HelmetProvider>
);
initTracking();
initShiprocket();
