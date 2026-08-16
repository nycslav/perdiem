import { supabase } from "./lib/supabase.js";

export function initializeApp() {
    const app = document.querySelector("#app");

    app.innerHTML = `
        <main>
            <h1>Perdiem</h1>
            <p>Application initialized successfully!</p>
        </main>
    `;
}