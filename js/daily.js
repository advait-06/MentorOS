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

        mentors.forEach(mentor => {

            const today = new Date().toISOString().split("T")[0];
            const activity = Database.getDailyActivity();
            const entry = activity.find(
                item => item.mentorId === mentor.id && item.date === today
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

                <td><input type="checkbox" class="checkbox daily-check" data-id="${mentor.id}" data-field="available" ${entry.available ? "checked" : ""}></td>

            </tr>

            `;

        });

        const html = `

        <div class="page page-enter">

            <div class="space-between">

                <div>
                    <h2>📋 Daily Activity</h2>
                    <p class="muted">Bulk update today's activity for all mentors. Individual updates are available from the Mentor Profile.</p>
                </div>

                ${UI.button("💾 Save Today's Activity","primary","saveDaily")}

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

                                <th>Available</th>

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

        rows.forEach(box => {

            const id = box.dataset.id;

            const field = box.dataset.field;

            if (!data[id]) {

                data[id] = {

                    mentorId: id,

                    date: new Date()

                        .toISOString()

                        .split("T")[0]

                };

            }

            data[id][field] = box.checked;

        });

        const activity = Database.getDailyActivity();

        Object.values(data).forEach(entry => {
            const index = activity.findIndex(
                item => item.mentorId === entry.mentorId && item.date === entry.date
            );

            if (index >= 0) {
                activity[index] = entry;
            } else {
                activity.push(entry);
            }
        });

        Database.saveDailyActivity(activity);

        UI.toast("Daily Activity Saved Successfully");

    }

};



function renderDaily() {

    Daily.render();

}