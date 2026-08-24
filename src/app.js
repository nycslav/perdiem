import { supabase } from "./lib/supabase.js";
import { initializeRouter } from "./router/router.js"

export function initializeApp() {
    initializeRouter();
}