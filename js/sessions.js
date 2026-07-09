/* ===========================================
   MentorOS Sessions Module
   =========================================== */

const Sessions = {

    render() {

        const mentors = Database.getMentors();

        const mentorOptions = mentors.map(mentor =>
            `<option value="${mentor.id}">${mentor.name} (${mentor.group})</option>`
        ).join("");

        const html = `

        <div class="page page-enter">

            <div class="space-between">

                <h2>📚 Session Tracker</h2>

                ${UI.button(
                    "💾 Save Sessions",
                    "primary",
                    "saveSessions"
                )}

            </div>

            <select id="mentorSessionSelect">
                <option value="">Select Mentor</option>
                ${mentorOptions}
            </select>

            <div id="mentorSessionContainer"></div>

        </div>

        `;

        UI.render(html);

        this.attachEvents();

    },



    renderMentorSessions(mentorId) {

        const container = document.getElementById("mentorSessionContainer");

        if (!mentorId) {

            container.innerHTML = UI.card(

                "Mentor Sessions",

                "<p>Select a mentor to manage conducted sessions.</p>",

                "glass-card"

            );

            return;

        }

        const premiumTemplates = Database.getSessionTemplates("premium");

        const sessionTitles = premiumTemplates.map(session => ({
            id: session.id,
            title: session.title
        }));

        const completedSessions = Database.getMentorSessionProgress?.(mentorId) || [];

        let checks = "";

        sessionTitles.forEach(session => {

            const completedSession = completedSessions.find(s => s.id === session.id) || {};

            const checked = completedSessions.some(s => s.id === session.id) ? "checked" : "";

            checks += `
    <label class="session-item">
        <input
            type="checkbox"
            class="checkbox mentor-session-check"
            data-session-id="${session.id}"
            ${checked}
        >
        ${session.title}
<div class="session-meta">
    <input
        type="date"
        class="input session-date"
        data-session-id="${session.id}"
        value="${completedSession.date || ""}"
    >

    <input
        type="url"
        class="input session-drive"
        data-session-id="${session.id}"
        placeholder="Google Drive Link"
        value="${completedSession.driveLink || ""}"
    >
</div>
    </label>`;

        });

        container.innerHTML = `

        <div class="glass-card session-card">

            <h3>Premium Sessions</h3>

            ${checks}

        </div>

        `;

    },



    renderCategory(title,type,data){

        if(Object.keys(data).length===0){

            return UI.card(

                title,

                "<p>No groups available.</p>"

            );

        }

        let cards="";

        Object.keys(data).forEach(group=>{

            cards+=this.renderGroup(

                type,

                group,

                data[group]

            );

        });

        return `

        <div>

            <h3>${title}</h3>

            <br>

            <div class="session-group">

                ${cards}

            </div>

        </div>

        `;

    },



    renderGroup(type,group,sessions){

        let checks="";

        Object.keys(sessions).forEach(session=>{

            checks+=`

            <label>

                <input

                    type="checkbox"

                    class="checkbox session-check"

                    data-type="${type}"

                    data-group="${group}"

                    data-session="${session}"

                    ${sessions[session] ? "checked" : ""}

                >

                ${session}

            </label>

            `;

        });

        return `

        <div class="glass-card session-card">

            <h3>${group}</h3>

            ${checks}

        </div>

        `;

    },



    attachEvents(){

        document

            .getElementById("saveSessions")

            ?.addEventListener(

                "click",

                ()=>this.save()

            );

        document

            .getElementById("mentorSessionSelect")

            ?.addEventListener(

                "change",

                e => this.renderMentorSessions(e.target.value)

            );

        this.renderMentorSessions(document.getElementById("mentorSessionSelect")?.value || "");

    },



    save(){

        const mentorSelect = document.getElementById("mentorSessionSelect");

        const mentorId = mentorSelect?.value;

        if (!mentorId) {

            UI.toast("Please select a mentor first.");

            return;

        }

        const completedSessions = [];

        document

            .querySelectorAll(".mentor-session-check")

            .forEach(box => {

                if (box.checked) {

                    const sessionId = box.dataset.sessionId;
                    const date = document.querySelector(`.session-date[data-session-id="${sessionId}"]`)?.value || "";
                    const driveLink = document.querySelector(`.session-drive[data-session-id="${sessionId}"]`)?.value || "";

                    completedSessions.push({
                        id: sessionId,
                        date,
                        driveLink
                    });

                }

            });

        Database.saveMentorSessionProgress(mentorId, completedSessions);

        UI.toast("Session progress saved.");

    }

};



function renderSessions(){

    Sessions.render();

}