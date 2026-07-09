/* ===========================================
   MentorOS Mentors Module
   =========================================== */

const Mentors = {
    selectedMentorId: null,

    render() {

        const mentors = Database.getMentors();


        const premiumGroups = Database.getPremiumGroups();
        const eliteGroups = Database.getEliteGroups();

        const groupOptions = `
            <optgroup label="Premium">
                ${premiumGroups.map(group => `<option value="${group}">${group}</option>`).join("")}
            </optgroup>
            <optgroup label="Elite">
                ${eliteGroups.map(group => `<option value="${group}">${group}</option>`).join("")}
            </optgroup>
        `;

        const html = `

        <div class="page page-enter">

            <div class="space-between">

                <h2>👥 Mentor Management</h2>

                ${UI.button(
                    "➕ Add Mentor",
                    "primary",
                    "addMentorBtn"
                )}

            </div>

            <div class="glass-card">

                <div class="row">

                    <input
                        id="mentorName"
                        class="input"
                        placeholder="Mentor Name"
                    >

                    <input
                        id="mentorPhone"
                        class="input"
                        placeholder="Phone Number"
                    >

                    <select id="mentorGroup" class="select">
                        <option value="">Select Group</option>
                        ${groupOptions}
                    </select>
                    <button
                        id="addGroupBtn"
                        class="btn btn-secondary"
                        type="button">
                        + Group
                    </button>

                </div>

            </div>

            <div class="mentor-layout">

                <div class="glass-card mentor-list">

                    <h3>Mentors</h3>

                    <input
                        id="mentorSearch"
                        class="input"
                        placeholder="Search mentor..."
                    >

                    <br><br>

                    <select id="mentorSelector" class="select">
                        <option value="">Select Mentor</option>
                        ${mentors.map(m => `
                            <option value="${m.id}">
                                ${m.name} (${m.group})
                            </option>
                        `).join("")}
                    </select>

                </div>

                <div class="glass-card mentor-profile">

                    <h3>Mentor Profile</h3>

                    <p class="muted">
                        Select a mentor from the left to view and edit their profile.
                    </p>

                </div>

            </div>

        </div>

        `;

        UI.render(html);

        if (this.selectedMentorId) {
            const selector = document.getElementById("mentorSelector");
            if (selector) {
                selector.value = this.selectedMentorId;
                this.renderMentorProfile(this.selectedMentorId);
            }
        }

        this.attachEvents();

    },



    renderMentorProfile(mentorId) {

        const mentor = Database.find("mentors", mentorId);

        const container = document.querySelector(".mentor-profile");

        if (!container) return;

        if (!mentor) {
            container.innerHTML = `
                <h3>Mentor Profile</h3>
                <p class="muted">Select a mentor from the left to view and edit their profile.</p>
            `;
            return;
        }

        const meetings = Database.getMeetings();
        const meeting = meetings.find(item => item.mentorId === mentor.id);
        const meetingCount = meeting ? meeting.count : 0;

        const workingDate = AppState.getWorkingDate();
        const nextWorkingDay = new Date(workingDate);
        nextWorkingDay.setDate(nextWorkingDay.getDate() + 1);
        const nextWorkingDate = nextWorkingDay.toISOString().split("T")[0];
        const activity = Database.getDailyActivityByDate(workingDate).find(
            item => item.mentorId === mentor.id
        ) || {};
        const nextDayActivity = Database.getDailyActivityByDate(nextWorkingDate).find(
            item => item.mentorId === mentor.id
        ) || {};

        const templates = Database.getSessionTemplates(
            mentor.group.startsWith("P") ? "premium" : "elite"
        );
        const completedSessions = Database.getMentorSessionProgress(mentor.id);
        const completedSessionIds = completedSessions.map(session => session.id);

        const premiumGroups = Database.getPremiumGroups();
        const eliteGroups = Database.getEliteGroups();
        const allGroups = [...premiumGroups, ...eliteGroups];

        container.innerHTML = `
            <h3>👤 Mentor Profile</h3>
            <p class="muted">Editing: <strong>${mentor.name}</strong></p>

            <div class="glass-card">
                <h4>Basic Information</h4>

                <label>Name</label>
                <input id="profileName" class="input" value="${mentor.name}">

                <label>Phone</label>
                <input id="profilePhone" class="input" value="${mentor.phone || ""}">

                <label>Group</label>
                <select id="profileGroup" class="select">
                    ${allGroups.map(group => `
                        <option value="${group}" ${mentor.group === group ? "selected" : ""}>
                            ${group}
                        </option>
                    `).join("")}
                </select>

                <label>Status</label>
                <select id="profileStatus" class="select">
                    <option value="Active" ${mentor.active !== false ? "selected" : ""}>Active</option>
                    <option value="Inactive" ${mentor.active === false ? "selected" : ""}>Inactive</option>
                </select>

                <br><br>

                <button id="saveProfile" class="btn btn-primary">
                    💾 Save Profile
                </button>
                <button id="deleteMentor" class="btn btn-danger">
                    🗑 Delete Mentor
                </button>
            </div>

            <div class="glass-card">
                <h4>Working Day Activity</h4>

                <label><input id="activityCalls" type="checkbox" ${activity.calls ? "checked" : ""}> Calls</label><br>
                <label><input id="activityDMs" type="checkbox" ${activity.dms ? "checked" : ""}> DMs</label><br>
                <label><input id="activityFollowUps" type="checkbox" ${activity.followUps ? "checked" : ""}> Follow Ups</label><br>
                <label><input id="activityQueries" type="checkbox" ${activity.queries ? "checked" : ""}> Queries</label><br>
                <label><input id="activityAvailable" type="checkbox" ${nextDayActivity.available ? "checked" : ""}> Available Next Working Day</label><br><br>

                <button id="saveActivity" class="btn btn-primary">
                    Save Activity
                </button>
            </div>

            <div class="glass-card">
                <h4>Meetings</h4>
                <div class="row">
                    <button id="meetingMinus" class="btn btn-danger">−</button>
                    <h3 id="meetingCount">${meetingCount}</h3>
                    <button id="meetingPlus" class="btn btn-success">+</button>
                </div>
            </div>

            <div class="glass-card">
                <h4>Session Progress</h4>
                ${templates.length ? templates.map(session => `
                    <label>
                        <input
                            type="checkbox"
                            class="session-check"
                            data-session-id="${session.id}"
                            ${completedSessionIds.includes(session.id) ? "checked" : ""}>
                        ${session.title}
                    </label><br>
                `).join("") : `<p class="muted">No session templates available.</p>`}
            </div>
        `;

        const plus = document.getElementById("meetingPlus");
        const minus = document.getElementById("meetingMinus");

        plus?.addEventListener("click", () => {
            Database.incrementMeeting(mentor.id);
            this.renderMentorProfile(mentor.id);
        });

        minus?.addEventListener("click", () => {
            Database.decrementMeeting(mentor.id);
            this.renderMentorProfile(mentor.id);
        });

        document.getElementById("saveProfile")?.addEventListener("click", () => {

            Database.updateMentor(mentor.id, {
                name: document.getElementById("profileName").value,
                phone: document.getElementById("profilePhone").value,
                group: document.getElementById("profileGroup").value,
                active: document.getElementById("profileStatus").value === "Active"
            });

            UI.toast("Profile Updated");
            this.selectedMentorId = mentor.id;
            this.render();
        });

        document.getElementById("saveActivity")?.addEventListener("click", () => {
            // Save today's activity (no available property)
            const entry = {
                mentorId: mentor.id,
                date: workingDate,
                calls: document.getElementById("activityCalls").checked,
                dms: document.getElementById("activityDMs").checked,
                followUps: document.getElementById("activityFollowUps").checked,
                queries: document.getElementById("activityQueries").checked
            };
            Database.saveDailyActivity(
                workingDate,
                [entry]
            );
            // Save next working day's availability for this mentor, preserving other fields
            const availableNextDay = document.getElementById("activityAvailable").checked;
            const nextWorkingDay = new Date(workingDate);
            nextWorkingDay.setDate(nextWorkingDay.getDate() + 1);
            const nextWorkingDate = nextWorkingDay.toISOString().split("T")[0];
            // Load existing entry for next working day
            const nextDayEntries = Database.getDailyActivityByDate(nextWorkingDate);
            let updatedNextDayEntry = nextDayEntries.find(e => e.mentorId === mentor.id);
            if (updatedNextDayEntry) {
                updatedNextDayEntry = { ...updatedNextDayEntry, available: availableNextDay };
            } else {
                updatedNextDayEntry = {
                    mentorId: mentor.id,
                    date: nextWorkingDate,
                    available: availableNextDay
                };
            }
            Database.saveDailyActivity(
                nextWorkingDate,
                [updatedNextDayEntry]
            );
            UI.toast("Working Day activity saved. Next Working Day availability updated.");
        });

        document.querySelectorAll(".session-check").forEach(box => {
            box.addEventListener("change", () => {
                const selected = [...document.querySelectorAll(".session-check:checked")]
                    .map(item => ({
                        id: item.dataset.sessionId,
                        date: "",
                        driveLink: ""
                    }));
                Database.saveMentorSessionProgress(mentor.id, selected);
                UI.toast("Session progress saved.");
            });
        });

        document.getElementById("deleteMentor")?.addEventListener("click", () => {
            if (!confirm(`Delete mentor "${mentor.name}"?\n\nThis action cannot be undone.`)) {
                return;
            }

            Database.deleteMentor(mentor.id);
            this.selectedMentorId = null;
            UI.toast("Mentor deleted successfully.");
            this.render();
        });
    },

    attachEvents(){

        document

            .getElementById("addMentorBtn")

            ?.addEventListener(

                "click",

                ()=>this.add()

            );

        document
            .getElementById("addGroupBtn")
            ?.addEventListener("click", () => {
                // Save current form values
                const currentName = document.getElementById("mentorName").value;
                const currentPhone = document.getElementById("mentorPhone").value;
                const currentGroup = document.getElementById("mentorGroup").value;

                const category = prompt("Enter category (premium / elite)", "premium");
                if (!category) return;

                const group = prompt("Enter new group name (e.g. P6 or E4)");
                if (!group) return;

                Database.addGroup(category.toLowerCase(), group.toUpperCase());

                UI.toast("Group Added Successfully");

                this.render();
                // Restore form values
                document.getElementById("mentorName").value = currentName;
                document.getElementById("mentorPhone").value = currentPhone;
                document.getElementById("mentorGroup").value = group.toUpperCase();
                document.getElementById("mentorName").focus();
            });

        const search = document.getElementById("mentorSearch");
        const selector = document.getElementById("mentorSelector");

        search?.addEventListener("input", () => {
            const query = search.value.toLowerCase().trim();
            [...selector.options].forEach((option, index) => {
                if (index === 0) return;
                option.hidden = !option.text.toLowerCase().includes(query);
            });
        });

        selector?.addEventListener("change", () => {
            if (!selector.value) {
                this.selectedMentorId = null;
                this.renderMentorProfile(null);
                return;
            }
            this.selectedMentorId = selector.value;
            this.renderMentorProfile(selector.value);
        });



        document
            .querySelectorAll(".delete-btn")
            .forEach(button=>{
                button.addEventListener(
                    "click",
                    ()=>{
                        if(confirm("Delete this mentor?")){
                            const deletedId = button.dataset.id;
                            Database.deleteMentor(
                                deletedId
                            );
                            if (this.selectedMentorId === deletedId) {
                                this.selectedMentorId = null;
                            }
                            this.render();
                        }
                    }
                );
            });



        document

            .querySelectorAll(".edit-btn")

            .forEach(button=>{

                button.addEventListener(

                    "click",

                    ()=>this.edit(

                        button.dataset.id

                    )

                );

            });

    },



    add(){

        const name =

            document

            .getElementById("mentorName")

            .value

            .trim();

        const phone =

            document

            .getElementById("mentorPhone")

            .value

            .trim();

        const group =

            document

            .getElementById("mentorGroup")

            .value;

        if(

            !name ||

            !group

        ){

            UI.toast(

                "Please enter mentor name and group."

            );

            return;

        }

        Database.saveMentor({
            name,
            phone,
            group
        });

        UI.toast(
            "Mentor Added Successfully"
        );

        const mentors = Database.getMentors();
        this.selectedMentorId = mentors[mentors.length - 1]?.id || null;
        // Clear input fields before rendering
        document.getElementById("mentorName").value = "";
        document.getElementById("mentorPhone").value = "";
        document.getElementById("mentorGroup").value = "";

        this.render();

    },



    edit(id){

        const mentor =

            Database.find(

                "mentors",

                id

            );

        if(!mentor) return;

        const name = prompt(

            "Mentor Name",

            mentor.name

        );

        if(name===null) return;

        const phone = prompt(

            "Phone",

            mentor.phone || ""

        );

        if(phone===null) return;

        const group = prompt(
            "Group",
            mentor.group
        );

        if(group===null) return;

        Database.updateMentor(

            id,

            {

                name,

                phone,

                group

            }

        );

        UI.toast(

            "Mentor Updated"

        );

        this.selectedMentorId = id;

        this.render();

    }

};



function renderMentors(){

    Mentors.render();

}