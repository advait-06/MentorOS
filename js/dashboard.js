/* ===========================================
   MentorOS Dashboard Module
   =========================================== */

const Dashboard = {

    render() {

        const mentors = Database.getMentors().length;

        const dailyEntries = Database.getDailyActivity().length;

        const meetings = Database.getMeetings();

        const totalMeetings = meetings.reduce(

            (sum, meeting) => sum + (meeting.count || 0),

            0

        );

        const premiumTemplates = Database.getSessionTemplates("premium").length;
        const eliteTemplates = Database.getSessionTemplates("elite").length;

        const completedToday = Database.getDailyActivity().filter(entry => {
            const today = new Date().toISOString().split("T")[0];
            return entry.date === today;
        }).length;

        const html = `

        <div class="page page-enter">

            <!-- ================= Stats ================= -->

            <div class="stats-grid">

                ${UI.statCard(
                    "Total Mentors",
                    mentors,
                    "👥"
                )}

                ${UI.statCard(
                    "Today's Activity",
                    completedToday,
                    "📋"
                )}

                ${UI.statCard(
                    "Meetings",
                    totalMeetings,
                    "📞"
                )}

                ${UI.statCard(
                    "Session Templates",
                    premiumTemplates + eliteTemplates,
                    "📚"
                )}

            </div>

            <!-- ================= Overview ================= -->

            <div class="dashboard-row">

                ${UI.card(

                    "Today's Overview",

                    `

                    <ul class="dashboard-list">
                        <li>👥 ${mentors} mentors registered</li>
                        <li>📋 ${completedToday} mentors updated today</li>
                        <li>📞 ${totalMeetings} meetings recorded</li>
                        <li>📚 ${premiumTemplates + eliteTemplates} session templates configured</li>
                    </ul>

                    `

                )}

                ${UI.card(

                    "Quick Actions",

                    `

                    <div class="column">

                        ${UI.button(

                            "👥 Open Mentors",

                            "primary",

                            "gotoMentors"

                        )}

                        ${UI.button(

                            "📚 Session Templates",

                            "secondary",

                            "gotoSessions"

                        )}

                        ${UI.button(

                            "📈 Reports",

                            "secondary",

                            "gotoReports"

                        )}

                        ${UI.button(

                            "⚙ Settings",

                            "secondary",

                            "gotoSettings"

                        )}

                    </div>

                    `

                )}

            </div>

            <!-- ================= Database ================= -->

            ${UI.card(

                "Database Information",

                `

                <div class="column">

                    <p>

                        <strong>Version:</strong>

                        2.0

                    </p>

                    <p>

                        <strong>Total Mentors:</strong>

                        ${mentors}

                    </p>

                    <p>

                        <strong>Daily Entries:</strong>

                        ${dailyEntries}

                    </p>

                    <p>

                        <strong>Meetings Recorded:</strong>

                        ${totalMeetings}

                    </p>

                    <p><strong>Session Templates:</strong> ${premiumTemplates + eliteTemplates}</p>

                    <p><strong>Today's Activity:</strong> ${completedToday}</p>

                </div>

                `

            )}

        </div>

        `;

        UI.render(html);

        this.attachEvents();

    },



    attachEvents() {

        document

            .getElementById("gotoSessions")

            ?.addEventListener(

                "click",

                () => loadPage("sessions")

            );



        document

            .getElementById("gotoMentors")

            ?.addEventListener(

                "click",

                () => loadPage("mentors")

            );



        document.getElementById("gotoReports")?.addEventListener(
            "click",
            () => loadPage("reports")
        );

        document.getElementById("gotoSettings")?.addEventListener(
            "click",
            () => loadPage("settings")
        );

    }

};


/* ===========================================
   Compatibility
   =========================================== */

function renderDashboard() {

    Dashboard.render();

}