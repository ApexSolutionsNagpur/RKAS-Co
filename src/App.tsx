import React from "react";
import { getDefaultWebsiteConfig } from "./core";
import { MotionProvider } from "./animations";
import { HomePage } from "./pages/HomePage";

const config = getDefaultWebsiteConfig("firm_prod", "ledger");

export function App() {
  return (
    <MotionProvider>
      <HomePage config={config} />
    </MotionProvider>
  );
}

export default App;
