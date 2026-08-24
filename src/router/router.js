import { routes } from "./routes.js";
import {render as renderNotFound } from "../pages/not-found.js";
import { render as renderPlaceholder } from "../pages/placeholder.js";

function getAppRoot() {
    const app = document.querySelector("#app");

    if(!app) {
        throw new error("Application root element #app was not found.");
    }

    return app;
}

export function navigate(path) {
    window.history.pushState({}, "", path);
    renderRoute();
}

export function renderRoute() {
    const app = getAppRoot();
    const path = window.location.pathname;
    const route = routes[path];

    if(!route) {
        document.title = "Not Found | Perdiem";
        app.innerHTML = renderNotFound();
        return;
    }

    if(route.redirect) {
        navigate(route.redirect);
        return;
    }

    document.title = `${route.title} | Perdiem`;
    app.innerHTML = renderPlaceholder(route.title);
}

export function initializeRouter() {
    document.addEventListener("click", handleNavigation);
    window.addEventListener("popstate", renderRoute);
    renderRoute();
}

function handleNavigation(event) {
    const link = event.target.closest("a[data-link]");

    if(!link) {
        return;
    }
    event.preventDefault();

    navigate(link.getAttribute("href"));
}