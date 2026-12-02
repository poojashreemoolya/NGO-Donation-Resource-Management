document.addEventListener("DOMContentLoaded", () => {
    const page = document.body.dataset.page;

    const configs = {
        volunteers: {
            key: "ngo_volunteers",
            fields: ["name", "email", "phone", "address", "skills", "availability"],
            labels: ["Name", "Email", "Phone", "Address", "Skills", "Availability"],
            searchable: ["name", "email", "phone", "skills"],
            required: ["name", "phone"],
            columns: ["name", "email", "phone", "skills", "availability"]
        },
        beneficiaries: {
            key: "ngo_beneficiaries",
            fields: ["name", "age", "phone", "address", "assistance", "date"],
            labels: ["Full Name", "Age", "Phone", "Address", "Assistance", "Registration Date"],
            searchable: ["name", "phone", "assistance"],
            required: ["name", "age", "phone", "assistance"],
            columns: ["name", "age", "phone", "address", "assistance", "date"]
        },
        activities: {
            key: "ngo_activities",
            fields: ["title", "date", "location", "description", "status"],
            labels: ["Activity Name", "Date", "Location", "Description", "Status"],
            searchable: ["title", "location", "description"],
            required: ["title", "date"],
            columns: ["title", "date", "location", "description", "status"]
        },
        requests: {
            key: "ngo_requests",
            fields: ["person", "phone", "requestType", "description", "date", "status"],
            labels: ["Person Name", "Phone", "Request Type", "Description", "Date", "Status"],
            searchable: ["person", "phone", "requestType", "description"],
            required: ["person", "phone", "requestType"],
            columns: ["person", "phone", "requestType", "description", "date", "status"]
        }
    };

    const config = configs[page];
    if (!config) return;

    const form = document.getElementById("recordForm");
    const tableBody = document.getElementById("recordTableBody");
    const search = document.getElementById("searchInput");
    const cancelButton = document.getElementById("cancelButton");
    const submitButton = document.getElementById("submitButton");

    if (!form || !tableBody) {
        console.error("Required form or table not found on", page);
        return;
    }

    let records = loadRecords();
    let editingId = null;

    function loadRecords() {
        try {
            return JSON.parse(localStorage.getItem(config.key)) || [];
        } catch {
            return [];
        }
    }

    function saveRecords() {
        localStorage.setItem(config.key, JSON.stringify(records));
    }

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[char]);
    }

    function getNextId() {
        return records.reduce((max, record) => Math.max(max, Number(record.id) || 0), 0) + 1;
    }

    function renderRecords(filter = "") {
        const term = filter.trim().toLowerCase();

        const filtered = records.filter(record =>
            config.searchable.some(field =>
                String(record[field] ?? "").toLowerCase().includes(term)
            )
        );

        tableBody.innerHTML = "";

        if (filtered.length === 0) {
            const row = document.createElement("tr");
            row.innerHTML = `<td colspan="${config.columns.length + 1}" class="empty">No records found.</td>`;
            tableBody.appendChild(row);
            return;
        }

        filtered.forEach(record => {
            const row = document.createElement("tr");

            const cells = config.columns.map(field =>
                `<td>${escapeHTML(record[field])}</td>`
            ).join("");

            row.innerHTML = `
                <td>${record.id}</td>
                ${cells}
                <td>
                    <button type="button" data-action="edit" data-id="${record.id}">Edit</button>
                    <button type="button" class="danger" data-action="delete" data-id="${record.id}">Delete</button>
                </td>
            `;

            tableBody.appendChild(row);
        });
    }

    function resetForm() {
        form.reset();
        editingId = null;
        submitButton.textContent = "Save Record";
        cancelButton.hidden = true;
    }

    form.addEventListener("submit", event => {
        event.preventDefault();

        const record = {};

        for (const field of config.fields) {
            const input = form.elements[field];
            record[field] = input ? input.value.trim() : "";
        }

        for (const field of config.required) {
            if (!record[field]) {
                alert("Please fill in all required fields.");
                form.elements[field].focus();
                return;
            }
        }

        if (record.phone && !/^[0-9]{10}$/.test(record.phone)) {
            alert("Enter a valid 10-digit phone number.");
            form.elements.phone.focus();
            return;
        }

        if (page === "beneficiaries" && (Number(record.age) < 1 || Number(record.age) > 120)) {
            alert("Enter an age between 1 and 120.");
            form.elements.age.focus();
            return;
        }

        if (editingId !== null) {
            records = records.map(item =>
                item.id === editingId ? { ...item, ...record } : item
            );
        } else {
            records.push({
                id: getNextId(),
                ...record,
                createdAt: new Date().toISOString()
            });
        }

        saveRecords();
        renderRecords(search ? search.value : "");
        resetForm();
    });

    tableBody.addEventListener("click", event => {
        const button = event.target.closest("button[data-action]");
        if (!button) return;

        const id = Number(button.dataset.id);
        const action = button.dataset.action;
        const record = records.find(item => item.id === id);

        if (!record) return;

        if (action === "edit") {
            editingId = id;

            config.fields.forEach(field => {
                if (form.elements[field]) {
                    form.elements[field].value = record[field] ?? "";
                }
            });

            submitButton.textContent = "Update Record";
            cancelButton.hidden = false;
            form.scrollIntoView({ behavior: "smooth", block: "start" });
        }

        if (action === "delete") {
            if (!confirm("Are you sure you want to delete this record?")) return;

            records = records.filter(item => item.id !== id);
            saveRecords();
            renderRecords(search ? search.value : "");

            if (editingId === id) resetForm();
        }
    });

    if (search) {
        search.addEventListener("input", () => renderRecords(search.value));
    }

    if (cancelButton) {
        cancelButton.addEventListener("click", resetForm);
    }

    renderRecords();
});