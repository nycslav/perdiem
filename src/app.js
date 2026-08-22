import { supabase } from "./lib/supabase.js";

export function initializeApp() {
    const app = document.querySelector("#app");

    app.innerHTML = `
        <main>
            <h1>Perdiem</h1>

            <section>
                <h2>CSS Foundation</h2>

                <p>
                    Perdiem's global styles are working.
                </p>

                <button type="button">
                    Test button
                </button>

                <label>
                    Test input
                    <input type="text" placeholder="Enter something">
                </label>
            </section>
        </main>
    `;
}