/* ===========================================
   MentorOS
   Application Controller
   =========================================== */

const App = {

    currentPage: "dashboard",

    pages: {

        dashboard: () => Dashboard.render(),

        daily: () => Daily.render(),

        sessions: () => Sessions.render(),

        meetings: () => Meetings.render(),

        reports: () => Reports.render(),

        mentors: () => Mentors.render(),

        settings: () => Settings.render()

    }

};


/* ===========================================
   Initialize Application
   =========================================== */

document.addEventListener(

    "DOMContentLoaded",

    initializeApp

);


function initializeApp(){

    updateDate();

    initializeNavigation();

    loadPage("dashboard");

    console.log("🚀 MentorOS Started");

}


/* ===========================================
   Sidebar Navigation
   =========================================== */

function initializeNavigation(){

    const buttons =

        document.querySelectorAll(".nav-item");

    buttons.forEach(button=>{

        button.addEventListener(

            "click",

            ()=>{

                const page =

                    button.dataset.page;

                console.log('Navigating to:', page);

                loadPage(page);

            }

        );

    });

}


/* ===========================================
   Page Router
   =========================================== */

function loadPage(page){

    console.log("Requested page:", page);
    console.log("Available:", Object.keys(App.pages));
    console.log("Exists:", page in App.pages);

    if(!(page in App.pages)){

        console.error("Unknown Page:", page);

        return;

    }

    App.currentPage = page;

    updateNavigation(page);

    updateTitle(page);

    clearContent();

    console.log("Calling renderer...");

    App.pages[page]();

    console.log("Renderer finished.");

}

/* ===========================================
   Update Sidebar
   =========================================== */

function updateNavigation(active){

    document

        .querySelectorAll(".nav-item")

        .forEach(button=>{

            button.classList.remove("active");

            if(

                button.dataset.page===active

            ){

                button.classList.add("active");

            }

        });

}


/* ===========================================
   Update Page Title
   =========================================== */

function updateTitle(page){

    const titles={

        dashboard:"Dashboard",

        daily:"Daily Activity",

        sessions:"Sessions",

        meetings:"Meetings",

        reports: "Reports",

        mentors:"Mentors",

        settings:"Settings"

    };

    document.getElementById(

        "pageTitle"

    ).textContent=

        titles[page];

}


/* ===========================================
   Clear Main Content
   =========================================== */

function clearContent(){

    const content=

        document.getElementById(

            "content"

        );

    content.innerHTML="";

}


/* ===========================================
   Date
   =========================================== */

function updateDate(){

    const today=

        new Date();

    document.getElementById(

        "todayDate"

    ).textContent=

        today.toLocaleDateString(

            "en-IN",

            {

                weekday:"long",

                day:"numeric",

                month:"long",

                year:"numeric"

            }

        );

}


/* ===========================================
   Render Helper
   =========================================== */

function render(html){

    const content=

        document.getElementById(

            "content"

        );

    content.innerHTML=html;

}


/* ===========================================
   Database Status
   =========================================== */

function setDatabaseStatus(status){

    document.getElementById(

        "databaseStatus"

    ).textContent=status;

}


/* ===========================================
   Last Saved
   =========================================== */

function updateLastSaved(){

    const time=

        new Date()

        .toLocaleTimeString(

            "en-IN"

        );

    document.getElementById(

        "lastSaved"

    ).textContent=time;

}