const Reports = {
    render() {
        // Fetch data
        const mentors = Database.getMentors();
        const meetings = Database.getMeetings();
        const activity = Database.getDailyActivity();
        const premiumTemplates = Database.getSessionTemplates("premium");
        const eliteTemplates = Database.getSessionTemplates("elite");

        // Calculate metrics
        const totalMentors = mentors ? mentors.length : 0;
        const totalMeetings = meetings ? meetings.reduce((sum, m) => sum + (m.count || 1), 0) : 0;
        const today = new Date().toISOString().slice(0, 10);
        const todaysActivity = activity
            ? activity.filter(a => (a.date || a.activityDate || "").slice(0, 10) === today).length
            : 0;
        const totalSessionTemplates = (premiumTemplates ? premiumTemplates.length : 0) +
                                      (eliteTemplates ? eliteTemplates.length : 0);

        // Render cards
        const statCards = `
            <div class="stat-cards-row">
                ${UI.statCard("Total Mentors", totalMentors)}
                ${UI.statCard("Total Meetings", totalMeetings)}
                ${UI.statCard("Today's Activity", todaysActivity)}
                ${UI.statCard("Session Templates", totalSessionTemplates)}
            </div>
        `;

        // Summary card
        const summaryCard = `
<div class="glass-card">
    <h2>Summary</h2>
    <ul class="dashboard-list">
        <li><strong>Total Mentors:</strong> ${totalMentors}</li>
        <li><strong>Total Meetings:</strong> ${totalMeetings}</li>
        <li><strong>Today's Activity:</strong> ${todaysActivity}</li>
        <li><strong>Session Templates:</strong> ${totalSessionTemplates}</li>
    </ul>
</div>`;

        // Export card
        const exportCard = `
<div class="glass-card">
    <h2>Export</h2>
    <p class="muted">Export functionality will be available in a future update.</p>
    <button class="btn btn-secondary" disabled>
        📄 Export CSV (Coming Soon)
    </button>
</div>`;

        // Compose HTML
        const html = `
            <div class="reports-page">
                <div class="page-header">
                    <div>
                        <h1>📈 Reports</h1>
                        <p class="muted">Overview of mentor performance and system activity.</p>
                    </div>
                </div>
                ${statCards}
                <div class="reports-cards">
                    ${summaryCard}
                    ${exportCard}
                </div>
            </div>
        `;
        UI.render(html);
        this.attachEvents();
    },
    attachEvents() {
        // Future: Add export functionality here
    }
};

function renderReports(){
    Reports.render();
}
// Expose Reports globally for app router
window.Reports = Reports;
window.renderReports = renderReports;