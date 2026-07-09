/* ===========================================
   MentorOS Database Layer
   =========================================== */

const STORAGE_KEY = "MentorOS_DB";
const FIRESTORE_COLLECTION = "mentoros";
const FIRESTORE_DOCUMENT = "database";

const Database = {

    async syncFromFirebase() {
        try {
            const doc = await db.collection(FIRESTORE_COLLECTION)
                .doc(FIRESTORE_DOCUMENT)
                .get();

            if (doc.exists) {
                localStorage.setItem(
                    STORAGE_KEY,
                    JSON.stringify(doc.data())
                );
                console.log("☁️ Database synced from Firebase");
            }
        } catch (error) {
            console.error("Firebase sync failed:", error);
        }
    },

    async syncToFirebase(database) {
        try {
            await db.collection(FIRESTORE_COLLECTION)
                .doc(FIRESTORE_DOCUMENT)
                .set(database);

            console.log("☁️ Database synced to Firebase");
        } catch (error) {
            console.error("Firebase upload failed:", error);
        }
    },

    /* =======================================
       Initialize Database
       ======================================= */

    async initialize() {

        if (!localStorage.getItem(STORAGE_KEY)) {

            const database = structuredClone(DefaultData);

            database.createdAt = new Date().toISOString();

            database.updatedAt = new Date().toISOString();

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(database)
            );

        }

        await this.syncFromFirebase();

    },

    /* =======================================
       Mentor Session Progress
       ======================================= */

    getMentorSessionProgress(mentorId) {

        const db = this.get();

        if (!db.mentorSessionProgress) {
            db.mentorSessionProgress = [];
            this.save(db);
        }

        const progress = db.mentorSessionProgress.find(
            item => item.mentorId === mentorId
        )?.completedSessions || [];

        // Backward compatibility: convert legacy string arrays to object arrays
        return progress.map(session => {
            if (typeof session === "string") {
                return {
                    id: session,
                    date: "",
                    driveLink: ""
                };
            }
            return {
                id: session.id,
                date: session.date || "",
                driveLink: session.driveLink || ""
            };
        });

    },

    saveMentorSessionProgress(mentorId, completedSessions) {

        const db = this.get();

        completedSessions = completedSessions.map(session => {
            if (typeof session === "string") {
                return {
                    id: session,
                    date: "",
                    driveLink: ""
                };
            }
            return {
                id: session.id,
                date: session.date || "",
                driveLink: session.driveLink || ""
            };
        });

        if (!db.mentorSessionProgress) {
            db.mentorSessionProgress = [];
        }

        const existing = db.mentorSessionProgress.find(
            item => item.mentorId === mentorId
        );

        if (existing) {
            existing.completedSessions = completedSessions;
            existing.updatedAt = new Date().toISOString();
        } else {
            db.mentorSessionProgress.push({
                id: crypto.randomUUID(),
                mentorId,
                completedSessions,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            });
        }

        this.save(db);

    },



    /* =======================================
       Get Database
       ======================================= */

    get() {

        return JSON.parse(
            localStorage.getItem(STORAGE_KEY)
        );

    },



    /* =======================================
       Save Database
       ======================================= */

    save(database) {

        database.updatedAt =
            new Date().toISOString();

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(database)
        );

        updateLastSaved();

        this.syncToFirebase(database);

    },



    /* =======================================
       Generic CRUD Helpers
       ======================================= */

    getCollection(name) {
        const db = this.get();
        return db[name];
    },

    insert(collection, item) {
        const db = this.get();
        const record = {
            id: crypto.randomUUID(),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            ...item
        };
        db[collection].push(record);
        this.save(db);
        return record;
    },

    update(collection, id, data) {
        const db = this.get();
        const index = db[collection].findIndex(item => item.id === id);
        if (index === -1) return null;
        db[collection][index] = {
            ...db[collection][index],
            ...data,
            updatedAt: new Date().toISOString()
        };
        this.save(db);
        return db[collection][index];
    },

    remove(collection, id) {
        const db = this.get();
        db[collection] = db[collection].filter(item => item.id !== id);
        this.save(db);
    },

    find(collection, id) {
        return this.getCollection(collection).find(item => item.id === id) || null;
    },

    findAll(collection) {
        return this.getCollection(collection);
    },

    /* =======================================
       Mentors
       ======================================= */

    getMentors() {
        return this.findAll("mentors");
    },

    saveMentor(mentor) {
        return this.insert("mentors", mentor);
    },

    updateMentor(id, updatedMentor) {
        return this.update("mentors", id, updatedMentor);
    },

    deleteMentor(id) {

        const db = this.get();

        // Remove mentor profile
        db.mentors = db.mentors.filter(
            mentor => mentor.id !== id
        );

        // Remove all daily activity records
        db.dailyActivity = (db.dailyActivity || []).filter(
            activity => activity.mentorId !== id
        );

        // Remove meeting records
        db.meetings = (db.meetings || []).filter(
            meeting => meeting.mentorId !== id
        );

        // Remove session progress
        db.mentorSessionProgress = (db.mentorSessionProgress || []).filter(
            progress => progress.mentorId !== id
        );

        this.save(db);
    },



    /* =======================================
       Daily Activity (UPSERT)
       ======================================= */

    getDailyActivity() {
        return this.get().dailyActivity || [];
    },

    getDailyActivityByDate(date) {
        return this.getDailyActivity().filter(item => item.date === date);
    },

    saveDailyActivity(date, activities) {

        const db = this.get();

        db.dailyActivity = db.dailyActivity.filter(
            item => item.date !== date
        );

        activities.forEach(activity => {
            db.dailyActivity.push({
                ...activity,
                date,
                updatedAt: new Date().toISOString()
            });
        });

        this.save(db);

    },

    saveDailyEntry(entry) {

        const db = this.get();

        const index = db.dailyActivity.findIndex(
            activity =>
                activity.mentorId === entry.mentorId &&
                activity.date === entry.date
        );

        if(index !== -1){
            db.dailyActivity[index] = {
                ...db.dailyActivity[index],
                ...entry,
                updatedAt: new Date().toISOString()
            };
        }
        else{
            db.dailyActivity.push({
                id: crypto.randomUUID(),
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                ...entry
            });
        }
        this.save(db);
    },

    getWorkingDate() {
        return AppState.getWorkingDate();
    },

    getWorkingDayActivity() {
        return this.getDailyActivityByDate(
            this.getWorkingDate()
        );
    },


    /* =======================================
       Meetings
       ======================================= */

    getMeetings() {
        return this.get().meetings || [];
    },

    saveMeetingCount(mentorId, count) {
        const db = this.get();
        const existing = db.meetings.find(
            item => item.mentorId === mentorId
        );
        if (existing) {
            existing.count = count;
            existing.updatedAt = new Date().toISOString();
        } else {
            db.meetings.push({
                id: crypto.randomUUID(),
                mentorId,
                count,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            });
        }
        this.save(db);
    },

    incrementMeeting(mentorId) {
        const db = this.get();
        let meeting = db.meetings.find(
            item => item.mentorId === mentorId
        );
        if (meeting) {
            meeting.count++;
            meeting.updatedAt = new Date().toISOString();
        } else {
            db.meetings.push({
                id: crypto.randomUUID(),
                mentorId,
                count: 1,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            });
        }
        this.save(db);
    },

    decrementMeeting(mentorId) {

        const db = this.get();

        const meeting = db.meetings.find(
            item => item.mentorId === mentorId
        );

        if (meeting && meeting.count > 0) {

            meeting.count--;

            this.save(db);

        }

    },



    /* =======================================
       Groups
       ======================================= */

    getPremiumGroups() {
        return this.get().settings.premiumGroups;
    },

    getEliteGroups() {
        return this.get().settings.eliteGroups;
    },

    addGroup(category, groupName) {

        const db = this.get();

        const key = `${category}Groups`;

        if (!db.settings[key].includes(groupName)) {
            db.settings[key].push(groupName);
            db.settings[key].sort();
            this.save(db);
        }

    },

    removeGroup(category, groupName) {

        const db = this.get();

        const key = `${category}Groups`;

        db.settings[key] = db.settings[key].filter(
            group => group !== groupName
        );

        this.save(db);

    },

    /* =======================================
       Session Templates
       ======================================= */

    getSessionTemplates(category) {
        return this.get().sessionTemplates?.[category] || [];
    },

    addSession(category, title) {

        const db = this.get();

        db.sessionTemplates[category].push({
            id: crypto.randomUUID(),
            title
        });

        this.save(db);

    },

    updateSession(category, sessionId, data) {

        const db = this.get();

        const session = db.sessionTemplates[category].find(
            item => item.id === sessionId
        );

        if (!session) return;

        Object.assign(session, data);

        this.save(db);

    },

    deleteSession(category, sessionId) {

        const db = this.get();

        db.sessionTemplates[category] = db.sessionTemplates[category].filter(
            item => item.id !== sessionId
        );

        this.save(db);

    },



    /* =======================================
       Export Database
       ======================================= */

    export() {

        return JSON.stringify(

            this.get(),

            null,

            2

        );

    },



    /* =======================================
       Import Database
       ======================================= */

    import(json) {

        localStorage.setItem(

            STORAGE_KEY,

            json

        );

        updateLastSaved();

    },



    /* =======================================
       Reset
       ======================================= */

    reset() {

        localStorage.removeItem(

            STORAGE_KEY

        );

        this.initialize();

    }

};



/* ===========================================
   Start Database
   =========================================== */

// Wait for Firebase sync before rendering the app
(async () => {
    await Database.initialize();
})();