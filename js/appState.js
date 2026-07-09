const AppState = {

    workingDate: new Date().toISOString().split("T")[0],

    listeners: [],

    getWorkingDate() {
        return this.workingDate;
    },

    setWorkingDate(date) {
        if (!date || date === this.workingDate) return;

        this.workingDate = date;

        this.notify();
    },

    nextDay() {
        const d = new Date(this.workingDate);
        d.setDate(d.getDate() + 1);
        this.setWorkingDate(d.toISOString().split("T")[0]);
    },

    previousDay() {
        const d = new Date(this.workingDate);
        d.setDate(d.getDate() - 1);
        this.setWorkingDate(d.toISOString().split("T")[0]);
    },

    today() {
        this.setWorkingDate(new Date().toISOString().split("T")[0]);
    },

    subscribe(callback) {
        if (typeof callback === "function") {
            this.listeners.push(callback);
        }
    },

    notify() {
        this.listeners.forEach(callback => callback(this.workingDate));
    }

};