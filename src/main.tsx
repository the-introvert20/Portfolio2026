import Snowfall from "./Snowfall";
import TargetCursor from "./TargetCursor";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
createRoot(document.getElementById("root")!).render(<>
  <Snowfall />
  <App />
  <TargetCursor targetSelector={'a[href], button, [role="button"], .cursor-target'} cursorColorOnTarget="#38B2AC" />
</>);
