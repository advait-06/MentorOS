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

    initializeNavigation();
    initializeMobileMenu();
    initializeWorkingDate();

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
   Mobile Navigation
   =========================================== */

function initializeMobileMenu(){

    const menuButton = document.getElementById("menuToggle");
    const sidebar = document.getElementById("sidebar");

    // Overlay support
    let overlay = document.getElementById("sidebarOverlay");
    if(!overlay){
        overlay = document.createElement("div");
        overlay.id = "sidebarOverlay";
        overlay.style.position = "fixed";
        overlay.style.inset = "0";
        overlay.style.background = "rgba(0,0,0,.35)";
        overlay.style.display = "none";
        overlay.style.zIndex = "999";
        document.body.appendChild(overlay);
    }

    if(!menuButton || !sidebar) return;

    menuButton.addEventListener("click", ()=>{
        const open = sidebar.classList.toggle("mobile-open");
        overlay.style.display = open ? "block" : "none";
    });

    overlay.addEventListener("click", ()=>{
        sidebar.classList.remove("mobile-open");
        overlay.style.display = "none";
    });

    document.querySelectorAll(".nav-item").forEach(item=>{
        item.addEventListener("click", ()=>{
            if(window.innerWidth <= 600){
                sidebar.classList.remove("mobile-open");
                overlay.style.display = "none";
            }
        });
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
   Working Date
   =========================================== */

function initializeWorkingDate() {

    const input = document.getElementById("workingDate");
    const previous = document.getElementById("previousDayBtn");
    const next = document.getElementById("nextDayBtn");
    const today = document.getElementById("todayBtn");

    input.value = AppState.getWorkingDate();

    previous.addEventListener("click", () => AppState.previousDay());
    next.addEventListener("click", () => AppState.nextDay());
    today.addEventListener("click", () => AppState.today());

    input.addEventListener("change", (event) => {
        AppState.setWorkingDate(event.target.value);
    });

    AppState.subscribe((date) => {
        input.value = date;
        loadPage(App.currentPage);
    });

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