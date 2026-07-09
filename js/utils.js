/* ===========================================
   MentorOS UI Component Library
   =========================================== */

const UI = {

    /* =======================================
       Render HTML
       ======================================= */

    render(html) {

        document.getElementById("content").innerHTML = html;

    },



    /* =======================================
       Glass Card
       ======================================= */

    card(title, body = "") {

        return `

        <div class="glass-card fade-in">

            ${title ? `<h3>${title}</h3>` : ""}

            ${body}

        </div>

        `;

    },



    /* =======================================
       Statistic Card
       ======================================= */

    statCard(title, value, icon = "📊") {

        return `

        <div class="stat-card hover-lift">

            <small>${icon} ${title}</small>

            <h2>${value}</h2>

        </div>

        `;

    },



    /* =======================================
       Button
       ======================================= */

    button(

        text,

        type = "primary",

        id = ""

    ) {

        return `

        <button

            ${id ? `id="${id}"` : ""}

            class="btn btn-${type}"

        >

            ${text}

        </button>

        `;

    },



    /* =======================================
       Input
       ======================================= */

    input(

        id,

        placeholder = "",

        value = ""

    ) {

        return `

        <input

            id="${id}"

            class="input"

            value="${value}"

            placeholder="${placeholder}"

        >

        `;

    },



    /* =======================================
       Textarea
       ======================================= */

    textarea(

        id,

        placeholder = ""

    ) {

        return `

        <textarea

            id="${id}"

            class="input textarea"

            placeholder="${placeholder}"

        ></textarea>

        `;

    },



    /* =======================================
       Badge
       ======================================= */

    badge(text, type = "primary") {

        return `

        <span class="badge badge-${type}">

            ${text}

        </span>

        `;

    },



    /* =======================================
       Divider
       ======================================= */

    divider() {

        return `

        <div class="divider"></div>

        `;

    },



    /* =======================================
       Empty State
       ======================================= */

    emptyState(

        title,

        message

    ) {

        return `

        <div class="empty-state">

            <h2>${title}</h2>

            <p>${message}</p>

        </div>

        `;

    },



    /* =======================================
       Progress Bar
       ======================================= */

    progress(value = 0) {

        return `

        <div class="progress">

            <div

                class="progress-fill"

                style="width:${value}%"

            ></div>

        </div>

        `;

    },



    /* =======================================
       Avatar
       ======================================= */

    avatar(name = "?") {

        return `

        <div class="avatar">

            ${name.charAt(0).toUpperCase()}

        </div>

        `;

    },



    /* =======================================
       Loading Spinner
       ======================================= */

    loading() {

        return `

        <div class="loading">

            <div class="spinner"></div>

        </div>

        `;

    },



    /* =======================================
       Format Date
       ======================================= */

    formatDate(date) {

        return new Date(date)

            .toLocaleDateString(

                "en-IN",

                {

                    day: "numeric",

                    month: "short",

                    year: "numeric"

                }

            );

    },



    /* =======================================
       Format Time
       ======================================= */

    formatTime(date) {

        return new Date(date)

            .toLocaleTimeString(

                "en-IN",

                {

                    hour: "2-digit",

                    minute: "2-digit"

                }

            );

    },



    /* =======================================
       Toast
       ======================================= */

    toast(message) {

        alert(message);

    }

};