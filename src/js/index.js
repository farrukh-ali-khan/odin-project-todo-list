/**
 * Main Entry Point
 * ================
 * Initializes the application
 * Imports all modules and starts the DOM handler
 */

import DOMHandler from "./domHandler.js";
import "../css/styles.css";

// Initialize the app when DOM is ready
document.addEventListener("DOMContentLoaded", () => {
  console.log("🚀 Todo App Starting...");

  try {
    // Create DOM handler instance
    // This will automatically load data from storage and render the UI
    new DOMHandler();

    console.log("✅ Todo App Ready!");
    console.log("💡 Tip: Open DevTools (F12) to see console logs");
  } catch (error) {
    console.error("❌ Error initializing app:", error);
    document.body.innerHTML = "<h1>Error loading app</h1>";
  }
});

// Handle any unhandled errors
window.addEventListener("error", (event) => {
  console.error("❌ Unhandled Error:", event.error);
});

window.addEventListener("unhandledrejection", (event) => {
  console.error("❌ Unhandled Promise Rejection:", event.reason);
});
