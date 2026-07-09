/* ===========================================
   MentorOS Default Data
   =========================================== */

const DefaultData = {

    version: "2.0",

    mentors: [],

    dailyActivity: [],

    meetings: [],

    sessionTemplates: {
        premium: [
            { id: crypto.randomUUID(), title: "MHT CET Results Analysis & Complete Admission Roadmap" },
            { id: crypto.randomUUID(), title: "CAP Registration & Document Verification Process" },
            { id: crypto.randomUUID(), title: "College Navigator Tool & College Preference Planning" },
            { id: crypto.randomUUID(), title: "Student Profile Form Filling" },
            { id: crypto.randomUUID(), title: "Branch Selection (CSE, IT, AI, Core Branches)" },
            { id: crypto.randomUUID(), title: "College Selection Strategy" },
            { id: crypto.randomUUID(), title: "Option Form Filling Strategy" },
            { id: crypto.randomUUID(), title: "CAP Round Strategy" },
            { id: crypto.randomUUID(), title: "Scholarships & TFWS" },
            { id: crypto.randomUUID(), title: "ILS / ACAP / Spot Rounds" },
            { id: crypto.randomUUID(), title: "Career Guidance – Placements, Higher Studies & Skill Development" }
        ],
        elite: []
    },

    settings: {
        premiumGroups: ["P1", "P2", "P3", "P4", "P5"],
        eliteGroups: ["E1", "E2", "E3"]
    }

};