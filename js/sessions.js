/* ===========================================
   MentorOS Sessions Module
   =========================================== */

const Sessions = {

    render() {

        const premiumSessions = Database.getSessionTemplates("premium");

        const eliteSessions = Database.getSessionTemplates("elite");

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

            ${this.renderCategory(
                "⭐ Premium Sessions",
                "premium",
                premiumSessions
            )}

            ${this.renderCategory(
                "👑 Elite Sessions",
                "elite",
                eliteSessions
            )}

        </div>

        `;

        UI.render(html);

        this.attachEvents();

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

    },



    save(){

        const premium={};

        const elite={};

        document

            .querySelectorAll(".session-check")

            .forEach(box=>{

                const type=

                    box.dataset.type;

                const group=

                    box.dataset.group;

                const session=

                    box.dataset.session;

                const target=

                    type==="premium"

                    ? premium

                    : elite;

                if(!target[group]){

                    target[group]={};

                }

                target[group][session]=

                    box.checked;

            });

        Database.saveSessionTemplates("premium", premium);
        Database.saveSessionTemplates("elite", elite);

        UI.toast(

            "Sessions Saved Successfully"

        );

    }

};



function renderSessions(){

    Sessions.render();

}