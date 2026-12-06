export function render(title) {
    return `
        <main>
            <nav>
                <a href="/today" data-link>Today</a>
                <a href="/calendar" data-link>Calendar</a>
                <a href="/tasks" data-link>Tasks</a>
                <a href="/progress" data-link>Progress</a>
            </nav>
            <h1>${title}</h1>
            <p>This page has not been implemented yet</p>
        </main>
    `;
}