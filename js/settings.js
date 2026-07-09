const Settings = {
    render() {
        const premiumGroups = Database.getPremiumGroups().join(", ") || "<span class='muted'>None</span>";
        const eliteGroups = Database.getEliteGroups().join(", ") || "<span class='muted'>None</span>";
        const mentorsCount = Database.getMentors().length;
        const premiumTemplates = Database.getSessionTemplates("premium").length;
        const eliteTemplates = Database.getSessionTemplates("elite").length;
        const sessionTemplates = premiumTemplates + eliteTemplates;

        const html = `
            <div class="page-header">
                <h1>⚙️ Settings</h1>
                <div class="muted">Manage MentorOS preferences and data.</div>
            </div>
            <div class="settings-cards" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(340px, 1fr)); gap: 2rem;">
                <div class="glass-card">
                    <h2>👥 Groups</h2>
                    <div><span class="muted">Premium Groups:</span> ${premiumGroups}</div>
                    <div><span class="muted">Elite Groups:</span> ${eliteGroups}</div>
                    <div style="margin-top: 1rem;">
                        <button class="btn" id="addGroupBtn">➕ Add Group</button>
                        <button class="btn" id="removeGroupBtn">➖ Remove Group</button>
                    </div>
                </div>
                <div class="glass-card">
                    <h2>💾 Database</h2>
                    <div><span class="muted">Version:</span> ${Database.get().version}</div>
                    <div><span class="muted">Total Mentors:</span> ${mentorsCount}</div>
                    <div><span class="muted">Session Templates:</span> ${sessionTemplates}</div>
                    <div style="margin-top: 1rem;">
                        <button class="btn" id="backupBtn">📤 Backup Data</button>
                        <button class="btn" id="restoreBtn">📥 Restore Data</button>
                    </div>
                </div>
                <div class="glass-card">
                    <h2>🛠 System</h2>
                    <div style="margin-top: 1rem;">
                        <button class="btn" id="resetBtn">🔄 Reset MentorOS</button>
                    </div>
                </div>
                <div class="glass-card">
                    <h2>ℹ️ About</h2>
                    <div>MentorOS</div>
                    <div>Version ${Database.get().version}</div>
                    <div class="muted" style="margin-top: 0.5rem;">Built for Rising Education Mentor Management.</div>
                </div>
            </div>
        `;
        UI.render(html);
        this.attachEvents();
    },
    attachEvents() {
        const addGroupBtn = document.getElementById("addGroupBtn");
        if (addGroupBtn) {
            addGroupBtn.onclick = () => {
                let category = prompt("Enter group category (premium/elite):");
                if (!category) return;
                category = category.trim().toLowerCase();
                if (category !== "premium" && category !== "elite") {
                    UI.toast("Invalid category.");
                    return;
                }
                let group = prompt("Enter group name:");
                if (!group) return;
                group = group.trim().toUpperCase();
                const added = Database.addGroup(category, group);
                if (added === false) {
                    UI.toast("Group already exists");
                    return;
                }
                UI.toast("Group Added");
                this.render();
            };
        }
        const removeGroupBtn = document.getElementById("removeGroupBtn");
        if (removeGroupBtn) {
            removeGroupBtn.onclick = () => {
                let category = prompt("Enter group category (premium/elite):");
                if (!category) return;
                category = category.trim().toLowerCase();
                if (category !== "premium" && category !== "elite") {
                    UI.toast("Invalid category.");
                    return;
                }
                let group = prompt("Enter group name:");
                if (!group) return;
                group = group.trim().toUpperCase();
                const removed = Database.removeGroup(category, group);
                if (removed === false) {
                    UI.toast("Group not found");
                    return;
                }
                UI.toast("Group Removed");
                this.render();
            };
        }
        const backupBtn = document.getElementById("backupBtn");
        if (backupBtn) {
            backupBtn.onclick = () => {
                UI.toast("Backup feature will be available in v1.1.");
            };
        }
        const restoreBtn = document.getElementById("restoreBtn");
        if (restoreBtn) {
            restoreBtn.onclick = () => {
                UI.toast("Restore feature will be available in v1.1.");
            };
        }
        const resetBtn = document.getElementById("resetBtn");
        if (resetBtn) {
            resetBtn.onclick = () => {
                if (confirm("Are you sure you want to reset MentorOS? This cannot be undone.")) {
                    Database.reset();
                    UI.toast("MentorOS Reset Successfully");
                    location.reload();
                }
            };
        }
    }
};

function renderSettings(){
    Settings.render();
}