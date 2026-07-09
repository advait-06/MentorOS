/* ===========================================
   MentorOS Meetings Module
   =========================================== */

const Meetings = {

    render() {

        const mentors = Database.getMentors();

        if (mentors.length === 0) {

            UI.render(

                UI.emptyState(

                    "No Mentors Found",

                    "Please add mentors before recording meetings."

                )

            );

            return;

        }

        const meetings = Database.getMeetings();

        const counts = {};

        meetings.forEach(meeting => {

            counts[meeting.mentorId] = meeting.count;

        });

        let cards = "";

        mentors.forEach(mentor => {

            const count = counts[mentor.id] || 0;

            cards += `

            <div class="glass-card">

                <div class="space-between">

                    <div>

                        <h3>${mentor.name}</h3>

                        <p>${mentor.group}</p>

                    </div>
UI.badge(`${count} Total`, count > 0 ? "success" : "secondary")UI.badge("Meetings","primary")}

                </div>

                <br>

                <div class="row">

                    <button

                        class="btn btn-danger"

                        data-id="${mentor.id}"

                        data-action="decrease"

                        UI.toast("Session progress feature coming in the next update.");

                    >

                        −

                    </button>

                    <h2 id="count-${mentor.id}">

                        ${count}

                    </h2>

                    <button

                        class="btn btn-success"

                        data-id="${mentor.id}"

                        data-action="increase"

                    >

                        +

                    </button>

                </div>

            </div>

            `;

        });

        UI.render(`

        <div class="page page-enter">

            <h2>📞 Meeting Counter</h2>

            <div class="meeting-grid">

                ${cards}

            </div>

        </div>

        `);

        this.attachEvents();

    },



    attachEvents() {

        document

            .querySelectorAll("[data-action]")

            .forEach(button => {

                button.addEventListener(

                    "click",

                    () => {

                        const id = button.dataset.id;

                        const action = button.dataset.action;

                        if(action === "increase"){

                            this.increment(id);

                        }else{

                            this.decrement(id);

                        }

                    }

                );

            });

    },



    increment(id){

        const meetings = Database.getMeetings();

        const meeting = meetings.find(
            item => item.mentorId === id
        );

        if(!meeting){

            Database.saveMeetingCount(id,1);

        }else{

            Database.saveMeetingCount(
                id,
                meeting.count + 1
            );

        }

        this.render();

    },



    decrement(id){

        const meetings = Database.getMeetings();

        const meeting = meetings.find(
            item => item.mentorId === id
        );

        if(!meeting) return;

        Database.saveMeetingCount(
            id,
            Math.max(0, meeting.count - 1)
        );

        this.render();

    }
};



function renderMeetings(){

    Meetings.render();

}