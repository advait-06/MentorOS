const Reports = {
    render() {
        // Fetch data
        const mentors = Database.getMentors();
        const meetings = Database.getMeetings();
        const workingDate = AppState.getWorkingDate();
        const activity = Database.getDailyActivityByDate(workingDate);
        const previousWorkingDay = new Date(workingDate);
        previousWorkingDay.setDate(previousWorkingDay.getDate() - 1);
        const previousWorkingDate = previousWorkingDay.toISOString().split("T")[0];
        const plannedAvailability = Database.getDailyActivityByDate(workingDate);
        const premiumTemplates = Database.getSessionTemplates("premium");
        const eliteTemplates = Database.getSessionTemplates("elite");

        // Calculate metrics
        const totalMentors = mentors ? mentors.length : 0;
        const totalMeetings = meetings ? meetings.reduce((sum, m) => sum + (m.count || 1), 0) : 0;
        const todaysActivity = activity.length;
        const totalSessionTemplates = (premiumTemplates ? premiumTemplates.length : 0) +
                                      (eliteTemplates ? eliteTemplates.length : 0);

        const availableToday = plannedAvailability.filter(item => item.available).length;
        const unavailableToday = totalMentors - availableToday;
        const activeMentors = availableToday;
        const inactiveMentors = unavailableToday;
        const completionRate = totalMentors > 0
            ? Math.round((activeMentors / totalMentors) * 100)
            : 0;

        // Render cards
        const statCards = `
            <div class="stat-cards-row">
                ${UI.statCard("Total Mentors", totalMentors)}
                ${UI.statCard("Planned Available", activeMentors)}
                ${UI.statCard("Planned Unavailable", inactiveMentors)}
                ${UI.statCard("Total Meetings", totalMeetings)}
                ${UI.statCard(`Activity (${workingDate})`, todaysActivity)}
                ${UI.statCard("Completion", completionRate + "%")}
            </div>
        `;

        // Summary card
        const summaryCard = `
<div class="glass-card">
    <h2>Report Summary</h2>
    <ul class="dashboard-list">
        <li><strong>Working Date:</strong> ${workingDate}</li>
        <li><strong>Total Mentors:</strong> ${totalMentors}</li>
        <li><strong>Total Meetings:</strong> ${totalMeetings}</li>
        <li><strong>Activity Entries:</strong> ${todaysActivity}</li>
        <li><strong>Session Templates:</strong> ${totalSessionTemplates}</li>
        <li><strong>Planned Available Mentors:</strong> ${activeMentors}</li>
        <li><strong>Completion Rate:</strong> ${completionRate}%</li>
    </ul>
</div>`;

        // Mentor Activity card
        const mentorActivityRows = mentors.map(mentor => {
            const availabilityEntry = plannedAvailability.find(p => p.mentorId === mentor.id);
            const isAvailable = availabilityEntry ? availabilityEntry.available : false;
            const hasActivity = activity.some(a => a.mentorId === mentor.id);
            const mentorMeetings = meetings
                ? meetings.filter(m => m.mentorId === mentor.id)
                          .reduce((sum, m) => sum + (m.count || 1), 0)
                : 0;
            const sessionProgress = Database.getMentorSessionProgress(mentor.id);
            const completedSessions = sessionProgress ? sessionProgress.length : 0;
            const totalSessions = premiumTemplates ? premiumTemplates.length : 0;
            return `
                <tr>
                    <td>${mentor.name}</td>
                    <td>${mentor.group || "Ungrouped"}</td>
                    <td>${isAvailable ? "🟢 Available" : "🔴 Not Available"}</td>
                    <td>${hasActivity ? 'Yes' : 'No'}</td>
                    <td>${mentorMeetings}</td>
                    <td>${completedSessions}/${totalSessions}</td>
                </tr>
            `;
        }).join('');

        const mentorActivityCard = `
<div class="glass-card">
    <h2>Mentor Activity</h2>
    <table class="mentor-activity-table">
        <thead>
            <tr>
                <th>Mentor</th>
                <th>Group</th>
                <th>Planned Availability</th>
                <th>Activity Recorded</th>
                <th>Meetings</th>
                <th>Session Progress</th>
            </tr>
        </thead>
        <tbody>
            ${mentorActivityRows}
        </tbody>
    </table>
</div>`;

        // Group Summary card
        // Group mentors by mentor.group
        const groups = {};
        mentors.forEach(mentor => {
            const group = mentor.group || "Ungrouped";
            if (!groups[group]) {
                groups[group] = { total: 0, available: 0, activityRecorded: 0 };
            }
            groups[group].total += 1;
            const availabilityEntry = plannedAvailability.find(p => p.mentorId === mentor.id);
            if (availabilityEntry && availabilityEntry.available) {
                groups[group].available += 1;
            }
            const hasActivity = activity.some(a => a.mentorId === mentor.id);
            if (hasActivity) {
                groups[group].activityRecorded += 1;
            }
        });

        const groupSummaryRows = Object.entries(groups).map(([groupName, counts]) => {
            const completionPercent = counts.total > 0
                ? Math.round((counts.activityRecorded / counts.total) * 100)
                : 0;
            return `
                <tr>
                    <td>${groupName}</td>
                    <td>${counts.total}</td>
                    <td>${counts.available}</td>
                    <td>${counts.activityRecorded}</td>
                    <td>${completionPercent}%</td>
                </tr>
            `;
        }).join('');

        const groupSummaryCard = `
<div class="glass-card">
    <h2>Group Summary</h2>
    <table class="group-summary-table">
        <thead>
            <tr>
                <th>Group</th>
                <th>Mentors</th>
                <th>Available Today</th>
                <th>Activity Recorded</th>
                <th>Completion %</th>
            </tr>
        </thead>
        <tbody>
            ${groupSummaryRows}
        </tbody>
    </table>
</div>`;

        // Export card
        const exportCard = `
<div class="glass-card">
    <h2>Export Reports</h2>
    <p class="muted">Download the current Working Date report as a CSV file.</p>
    <button id="exportCsvBtn" class="btn btn-primary">
        📄 Export CSV
    </button>
</div>`;

        // Compose HTML
        const html = `
            <div class="reports-page">
                <div class="page-header">
                    <div>
                        <h1>📈 Reports</h1>
                        <p class="muted">Operational reports for the selected Working Date, combining planned availability, mentor activity, meetings and session progress to provide a complete daily overview.</p>
                    </div>
                </div>
                ${statCards}
                <div class="reports-cards">
                    ${summaryCard}
                    ${mentorActivityCard}
                    ${groupSummaryCard}
                    ${exportCard}
                </div>
            </div>
        `;
        UI.render(html);
        this.attachEvents();
    },
    attachEvents() {
        document.getElementById("exportCsvBtn")?.addEventListener("click", () => {
            this.exportCSV();
        });
    },
    exportCSV() {
        const workingDate = AppState.getWorkingDate();
        const mentors = Database.getMentors() || [];
        const meetings = Database.getMeetings() || [];
        const activity = Database.getDailyActivityByDate(workingDate) || [];
        const plannedAvailability = Database.getDailyActivityByDate(workingDate) || [];
        const premiumTemplates = Database.getSessionTemplates("premium") || [];

        // Overall stats
        const totalMentors = mentors.length;
        const availableToday = plannedAvailability.filter(item => item.available).length;
        const unavailableToday = totalMentors - availableToday;
        const activitySubmitted = activity.length;
        const totalMeetings = meetings.reduce((sum, m) => sum + (m.count || 1), 0);

        // Helper function to escape CSV fields
        function escapeCsvField(field) {
            if (field == null) return '';
            const str = String(field);
            if (str.includes('"') || str.includes(',') || str.includes('\n')) {
                return `"${str.replace(/"/g, '""')}"`;
            }
            return str;
        }

        // Build CSV string
        let csv = '';

        // A. Report Information
        csv += 'Report Information\n';
        csv += `Working Date,${workingDate}\n`;
        csv += `Generated At,${new Date().toISOString()}\n\n`;

        // B. Overall Statistics
        csv += 'Overall Statistics\n';
        csv += `Total Mentors,${totalMentors}\n`;
        csv += `Planned Available,${availableToday}\n`;
        csv += `Planned Unavailable,${unavailableToday}\n`;
        csv += `Activity Submitted,${activitySubmitted}\n`;
        csv += `Total Meetings,${totalMeetings}\n\n`;

        // C. Mentor Report Table
        csv += 'Mentor Report\n';
        csv += 'Mentor,Group,Planned Available,Activity Recorded,Meetings,Sessions Completed,Total Sessions\n';

        mentors.forEach(mentor => {
            const availabilityEntry = plannedAvailability.find(p => p.mentorId === mentor.id);
            const isAvailable = availabilityEntry ? availabilityEntry.available : false;

            const hasActivity = activity.some(a => a.mentorId === mentor.id);

            const mentorMeetings = meetings
                .filter(m => m.mentorId === mentor.id)
                .reduce((sum, m) => sum + (m.count || 1), 0);

            const sessionProgress = Database.getMentorSessionProgress(mentor.id) || [];
            const completedSessions = sessionProgress.length;
            const totalSessions = premiumTemplates.length;

            const row = [
                mentor.name,
                mentor.group || "Ungrouped",
                isAvailable ? "Yes" : "No",
                hasActivity ? "Yes" : "No",
                mentorMeetings,
                completedSessions,
                totalSessions
            ].map(escapeCsvField).join(',');

            csv += row + '\n';
        });

        // Create Blob and trigger download
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `MentorOS_Report_${workingDate}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        UI.toast("CSV report exported successfully.");
    }
};

function renderReports(){
    Reports.render();
}
// Expose Reports globally for app router
window.Reports = Reports;
window.renderReports = renderReports;