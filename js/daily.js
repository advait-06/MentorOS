/* ===========================================
   MentorOS Daily Activity Module
   =========================================== */

const Daily = {

    render() {

        const mentors = Database.getMentors();

        // Phase 2 Migration
        // Daily Activity is now managed primarily from the Mentor Profile.
        // This page remains available temporarily for bulk updates.

        if (mentors.length === 0) {

            UI.render(

                UI.emptyState(

                    "No Mentors Found",

                    "Add mentors first from the Mentors page."

                )

            );

            return;

        }

        let rows = "";

        const workingDate = AppState.getWorkingDate();
        const tomorrow = new Date(workingDate);
        tomorrow.setDate(tomorrow.getDate() + 1);
        const tomorrowDate = tomorrow.toISOString().split("T")[0];

        mentors.forEach(mentor => {

            const entry = Database.getDailyActivityByDate(workingDate).find(
                item => item.mentorId === mentor.id
            ) || {};

            const tomorrowEntry = Database.getDailyActivityByDate(tomorrowDate).find(
                item => item.mentorId === mentor.id
            ) || {};

            rows += `

            <tr>

                <td>${mentor.name}</td>

                <td>${mentor.group}</td>

                <td><input type="checkbox" class="checkbox daily-check" data-id="${mentor.id}" data-field="dms" ${entry.dms ? "checked" : ""}></td>

                <td><input type="checkbox" class="checkbox daily-check" data-id="${mentor.id}" data-field="calls" ${entry.calls ? "checked" : ""}></td>

                <td><input type="checkbox" class="checkbox daily-check" data-id="${mentor.id}" data-field="followUps" ${entry.followUps ? "checked" : ""}></td>

                <td><input type="checkbox" class="checkbox daily-check" data-id="${mentor.id}" data-field="queries" ${entry.queries ? "checked" : ""}></td>

                <td><input type="checkbox" class="checkbox daily-check" data-id="${mentor.id}" data-field="generalSession" ${entry.generalSession ? "checked" : ""}></td>

                <td><input type="checkbox" class="checkbox daily-check" data-id="${mentor.id}" data-field="dedicatedSession" ${entry.dedicatedSession ? "checked" : ""}></td>

                <td><input type="checkbox" class="checkbox daily-check" data-id="${mentor.id}" data-field="available" ${tomorrowEntry.available ? "checked" : ""}></td>

            </tr>

            `;

        });

        const html = `

        <div class="page page-enter">

            <div class="space-between">

                <div>
                    <h2>📋 Daily Activity</h2>
                    <p class="muted">Record mentor activity for the selected Working Date and plan mentor availability for the next Working Day. Historical records remain fully editable.</p>
                </div>

                ${UI.button("💾 Save Activity","primary","saveDaily")}

            </div>

            <div class="glass-card">

                <div class="daily-toolbar">

                    <input

                        id="dailySearch"

                        class="input"

                        placeholder="Search Mentor..."

                    >

                    <select

                        id="groupFilter"

                        class="select"

                    >

                        <option value="all">

                            All Groups

                        </option>

                    </select>

                </div>

            </div>

            <div class="glass-card">

                <div class="table-container">

                    <table class="table">

                        <thead>

                            <tr>

                                <th>Mentor</th>

                                <th>Group</th>

                                <th>DMs</th>

                                <th>Calls</th>

                                <th>Follow Ups</th>

                                <th>Queries</th>

                                <th>General</th>

                                <th>Dedicated</th>

                                <th>Available Next Working Day</th>

                            </tr>

                        </thead>

                        <tbody>

                            ${rows}

                        </tbody>

                    </table>

                </div>

            </div>

            <div class="stats-grid">

                ${UI.statCard("Mentors", mentors.length, "👥")}

                ${UI.statCard("Completed", "0", "✅")}

                ${UI.statCard("Available", "0", "🟢")}

                ${UI.statCard("Sessions", "0", "📚")}

            </div>

        </div>

        `;

        UI.render(html);

        this.populateGroups();

        this.attachEvents();

    },



    populateGroups() {

        const mentors = Database.getMentors();

        const select = document.getElementById("groupFilter");

        const groups = [...new Set(

            mentors.map(m => m.group)

        )];

        groups.sort();

        groups.forEach(group => {

            select.innerHTML += `

                <option value="${group}">

                    ${group}

                </option>

            `;

        });

    },



    attachEvents() {

        document

            .getElementById("saveDaily")

            ?.addEventListener(

                "click",

                () => this.save()

            );

    },



    save() {

        const rows = document.querySelectorAll(
            ".daily-check"
        );

        const data = {};

        const workingDate = AppState.getWorkingDate();
        const tomorrow = new Date(workingDate);
        tomorrow.setDate(tomorrow.getDate() + 1);
        const tomorrowDate = tomorrow.toISOString().split("T")[0];

        Database.getMentors().forEach(mentor => {
            data[mentor.id] = {
                mentorId: mentor.id,
                date: workingDate,
                dms: false,
                calls: false,
                followUps: false,
                queries: false,
                generalSession: false,
                dedicatedSession: false,
                available: false
            };
        });

        rows.forEach(box => {
            const id = box.dataset.id;
            const field = box.dataset.field;
            if (!data[id]) {
                data[id] = {
                    mentorId: id,
                    date: workingDate
                };
            }
            data[id][field] = box.checked;
        });

        // Extract today's activity fields except available
        const todayActivities = Object.values(data).map(item => {
            return {
                mentorId: item.mentorId,
                date: workingDate,
                dms: item.dms,
                calls: item.calls,
                followUps: item.followUps,
                queries: item.queries,
                generalSession: item.generalSession,
                dedicatedSession: item.dedicatedSession,
                available: false // explicitly false for today
            };
        });

        Database.saveDailyActivity(
            workingDate,
            todayActivities
        );

        // Now save tomorrow's availability separately
        const tomorrowActivities = Database.getDailyActivityByDate(tomorrowDate);

        const updatedTomorrowActivities = [];

        Database.getMentors().forEach(mentor => {
            const existingEntry = tomorrowActivities.find(item => item.mentorId === mentor.id) || {mentorId: mentor.id, date: tomorrowDate};
            updatedTomorrowActivities.push({
                mentorId: mentor.id,
                date: tomorrowDate,
                dms: existingEntry.dms || false,
                calls: existingEntry.calls || false,
                followUps: existingEntry.followUps || false,
                queries: existingEntry.queries || false,
                generalSession: existingEntry.generalSession || false,
                dedicatedSession: existingEntry.dedicatedSession || false,
                available: data[mentor.id].available
            });
        });

        Database.saveDailyActivity(
            tomorrowDate,
            updatedTomorrowActivities
        );

        UI.toast(`Activity saved for the Working Date. Next Working Day availability updated.`);

    }

};



function renderDaily() {

    Daily.render();

}