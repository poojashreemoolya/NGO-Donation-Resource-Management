
/* ==========================================
   DONOR MANAGEMENT
========================================== */

const donorForm = document.getElementById("donorForm");
const donorTableBody = document.getElementById("donorTableBody");
const formMessage = document.getElementById("formMessage");
const searchDonor = document.getElementById("searchDonor");
const donorCount = document.getElementById("donorCount");
const submitBtn = document.getElementById("submitBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");
const donorIdInput = document.getElementById("donor_id");

let allDonors = [];

if (donorForm) {

    async function loadDonors() {
        donorTableBody.innerHTML =
            '<tr><td colspan="7">Loading donors...</td></tr>';

        try {
            const response = await fetch("backend/get_donors.php");
            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Could not load donors");
            }

            allDonors = data.donors;
            displayDonors(allDonors);

        } catch (error) {
            donorTableBody.innerHTML =
                '<tr><td colspan="7">Unable to load donors.</td></tr>';
            console.error(error);
        }
    }

    function displayDonors(donors) {
        donorTableBody.innerHTML = "";

        if (donors.length === 0) {
            donorTableBody.innerHTML =
                '<tr><td colspan="7">No donors found.</td></tr>';
            donorCount.textContent = "Total donors: 0";
            return;
        }

        donors.forEach(donor => {
            const row = document.createElement("tr");

            const values = [
                donor.id,
                donor.donor_name,
                donor.donor_type,
                donor.phone,
                donor.email || "-",
                donor.address || "-"
            ];

            values.forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });

            const actionCell = document.createElement("td");

            const editButton = document.createElement("button");
            editButton.textContent = "Edit";
            editButton.className = "action-btn edit-btn";
            editButton.dataset.action = "edit";
            editButton.dataset.id = donor.id;

            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";
            deleteButton.className = "action-btn delete-btn";
            deleteButton.dataset.action = "delete";
            deleteButton.dataset.id = donor.id;

            actionCell.append(editButton, deleteButton);
            row.appendChild(actionCell);

            donorTableBody.appendChild(row);
        });

        donorCount.textContent = `Total donors: ${donors.length}`;
    }

    // Register a new donor or update an existing donor.
    donorForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const isEditing = donorIdInput.value !== "";
        const endpoint = isEditing
            ? "backend/update_donor.php"
            : "backend/add_donor.php";

        submitBtn.disabled = true;
        submitBtn.textContent = isEditing ? "Updating..." : "Registering...";

        formMessage.textContent = "";
        formMessage.className = "message";

        try {
            const formData = new FormData(donorForm);

            const response = await fetch(endpoint, {
                method: "POST",
                body: formData
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Operation failed");
            }

            formMessage.textContent = data.message;
            formMessage.classList.add("success");

            donorForm.reset();
            donorIdInput.value = "";
            cancelEditBtn.hidden = true;

            await loadDonors();

        } catch (error) {
            formMessage.textContent = error.message;
            formMessage.classList.add("error");
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = "Register Donor";
        }
    });

    // Handle Edit and Delete buttons.
    donorTableBody.addEventListener("click", async function (event) {
        const button = event.target.closest("button[data-action]");

        if (!button) return;

        const donorId = Number(button.dataset.id);
        const action = button.dataset.action;

        const donor = allDonors.find(
            item => Number(item.id) === donorId
        );

        if (!donor) return;

        if (action === "edit") {
            donorIdInput.value = donor.id;
            document.getElementById("donor_name").value = donor.donor_name;
            document.getElementById("donor_type").value = donor.donor_type;
            document.getElementById("phone").value = donor.phone;
            document.getElementById("email").value = donor.email || "";
            document.getElementById("address").value = donor.address || "";

            submitBtn.textContent = "Update Donor";
            cancelEditBtn.hidden = false;

            formMessage.textContent =
                "Editing donor: " + donor.donor_name;
            formMessage.className = "message";

            window.scrollTo({ top: 0, behavior: "smooth" });
        }

        if (action === "delete") {
            const confirmed = confirm(
                `Are you sure you want to delete ${donor.donor_name}?`
            );

            if (!confirmed) return;

            const formData = new FormData();
            formData.append("id", donor.id);

            button.disabled = true;

            try {
                const response = await fetch("backend/delete_donor.php", {
                    method: "POST",
                    body: formData
                });

                const data = await response.json();

                if (!response.ok || !data.success) {
                    throw new Error(data.message || "Could not delete donor");
                }

                formMessage.textContent = data.message;
                formMessage.className = "message success";

                await loadDonors();

            } catch (error) {
                formMessage.textContent = error.message;
                formMessage.className = "message error";
                button.disabled = false;
            }
        }
    });

    // Cancel editing.
    cancelEditBtn.addEventListener("click", function () {
        donorForm.reset();
        donorIdInput.value = "";

        submitBtn.textContent = "Register Donor";
        cancelEditBtn.hidden = true;

        formMessage.textContent = "";
        formMessage.className = "message";
    });

    // Search donors.
    searchDonor.addEventListener("input", function () {
        const searchText = this.value.toLowerCase().trim();

        const filteredDonors = allDonors.filter(donor =>
            donor.donor_name.toLowerCase().includes(searchText) ||
            donor.phone.toLowerCase().includes(searchText)
        );

        displayDonors(filteredDonors);
    });

    loadDonors();
}


/* ==========================================
   DONATION MANAGEMENT
========================================== */

const donationForm = document.getElementById("donationForm");

if (donationForm) {

    const donorSelect = document.getElementById("donor_id");
    const donationType = document.getElementById("donation_type");

    const monetaryFields = document.getElementById("monetaryFields");
    const physicalFields = document.getElementById("physicalFields");

    const donationMessage = document.getElementById("donationMessage");
    const donationSubmitBtn = document.getElementById("donationSubmitBtn");

    const receiptSection = document.getElementById("receiptSection");
    const receiptNumber = document.getElementById("receiptNumber");
    const receiptDetails = document.getElementById("receiptDetails");

    // Set today's local date.
    const today = new Date();

    const localDate = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0")
    ].join("-");

    document.getElementById("donation_date").value = localDate;

    // Load registered donors.
    async function loadDonationDonors() {
        try {
            const response = await fetch("backend/get_donors.php");
            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Could not load donors");
            }

            donorSelect.innerHTML =
                '<option value="">Select a donor</option>';

            data.donors.forEach(donor => {
                const option = document.createElement("option");
                option.value = donor.id;
                option.textContent =
                    `${donor.donor_name} (${donor.donor_type})`;

                donorSelect.appendChild(option);
            });

            if (data.donors.length === 0) {
                donorSelect.innerHTML =
                    '<option value="">Please register a donor first</option>';
            }

        } catch (error) {
            donorSelect.innerHTML =
                '<option value="">Unable to load donors</option>';

            console.error(error);
        }
    }

    // Show fields based on donation type.
    function toggleDonationFields() {
        const isMonetary = donationType.value === "Monetary";

        monetaryFields.hidden = !isMonetary;
        physicalFields.hidden = isMonetary;

        monetaryFields.querySelectorAll("input, select").forEach(field => {
            field.disabled = !isMonetary;
            field.required = isMonetary;
        });

        physicalFields.querySelectorAll("input, select").forEach(field => {
            field.disabled = isMonetary;
            field.required = !isMonetary;
        });
    }

    donationType.addEventListener("change", toggleDonationFields);

    toggleDonationFields();

    // Submit donation.
    donationForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        donationSubmitBtn.disabled = true;
        donationSubmitBtn.textContent = "Recording...";

        donationMessage.textContent = "";
        donationMessage.className = "message";

        receiptSection.hidden = true;

        try {
            const formData = new FormData(donationForm);

            const response = await fetch("backend/add_donation.php", {
                method: "POST",
                body: formData
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Could not record donation");
            }

            donationMessage.textContent = data.message;
            donationMessage.classList.add("success");

            receiptNumber.textContent =
                "Receipt Number: " + data.receipt_no;

            const selectedDonor =
                donorSelect.options[donorSelect.selectedIndex].textContent;

            let details = `Donor: ${selectedDonor}`;

            if (donationType.value === "Monetary") {
                details += ` | Amount: ₹${formData.get("amount")}`;
                details += ` | Payment: ${formData.get("payment_method")}`;
            } else {
                details += ` | Item: ${formData.get("item_name")}`;
                details += ` | Quantity: ${formData.get("quantity")} ${formData.get("unit")}`;
            }

            receiptDetails.textContent = details;
            receiptSection.hidden = false;

            donationForm.reset();

            document.getElementById("donation_date").value = localDate;
            donationType.value = "Monetary";

            toggleDonationFields();

        } catch (error) {
            donationMessage.textContent = error.message;
            donationMessage.classList.add("error");

        } finally {
            donationSubmitBtn.disabled = false;
            donationSubmitBtn.textContent = "Record Donation";
        }
    });

    loadDonationDonors();
}


/* ==========================================
   DONATION HISTORY
========================================== */

const donationHistoryBody =
    document.getElementById("donationHistoryBody");

if (donationHistoryBody) {

    const searchDonation = document.getElementById("searchDonation");
    const filterDonationType =
        document.getElementById("filterDonationType");

    const historyCount = document.getElementById("historyCount");

    let allDonationRecords = [];

    // Load all donation records.
    async function loadDonationHistory() {
        donationHistoryBody.innerHTML =
            '<tr><td colspan="7">Loading donations...</td></tr>';

        try {
            const response = await fetch("backend/get_donations.php");
            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || "Could not load donation history"
                );
            }

            allDonationRecords = data.donations;

            displayDonationHistory(allDonationRecords);

        } catch (error) {
            donationHistoryBody.innerHTML =
                '<tr><td colspan="7">Unable to load donation history.</td></tr>';

            historyCount.textContent =
                "Could not load donation records.";

            console.error(error);
        }
    }

    // Display donation records.
    function displayDonationHistory(donations) {
        donationHistoryBody.innerHTML = "";

        if (donations.length === 0) {
            donationHistoryBody.innerHTML =
                '<tr><td colspan="7">No donation records found.</td></tr>';

            historyCount.textContent = "Total donations: 0";
            return;
        }

        donations.forEach(donation => {
            const row = document.createElement("tr");

            let details = "";

            if (donation.donation_type === "Monetary") {
                details =
                    `₹${Number(donation.amount).toFixed(2)} | ${donation.payment_method || "-"}`;
            } else {
                details =
                    `${donation.item_name} | ${donation.quantity} ${donation.unit} | ${donation.category}`;
            }

            const values = [
                donation.receipt_no,
                donation.donor_name,
                donation.donation_type,
                details,
                donation.donation_date,
                donation.notes || "-"
            ];

            values.forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value ?? "-";
                row.appendChild(cell);
            });

            // Add Print Receipt button.
            const actionCell = document.createElement("td");

            const printButton = document.createElement("button");
            printButton.textContent = "Print Receipt";
            printButton.className = "action-btn print-btn";
            printButton.dataset.action = "print";
            printButton.dataset.id = donation.id;

            actionCell.appendChild(printButton);
            row.appendChild(actionCell);

            donationHistoryBody.appendChild(row);
        });

        historyCount.textContent =
            `Total donations: ${donations.length}`;
    }

    // Safely escape text before placing it in the receipt HTML.
    function escapeReceiptHTML(value) {
        return String(value ?? "-").replace(/[&<>"']/g, character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[character]);
    }

    // Print an individual donation receipt.
    donationHistoryBody.addEventListener("click", function (event) {

        const button = event.target.closest(
            'button[data-action="print"]'
        );

        if (!button) return;

        const donation = allDonationRecords.find(
            item => Number(item.id) === Number(button.dataset.id)
        );

        if (!donation) return;

        const printWindow = window.open(
            "",
            "_blank",
            "width=800,height=650"
        );

        if (!printWindow) {
            alert("Please allow pop-ups to print the receipt.");
            return;
        }

        let donationDetails = "";

        if (donation.donation_type === "Monetary") {

            donationDetails = `
                <p>
                    <strong>Amount:</strong>
                    ₹${escapeReceiptHTML(
                        Number(donation.amount).toFixed(2)
                    )}
                </p>

                <p>
                    <strong>Payment Method:</strong>
                    ${escapeReceiptHTML(donation.payment_method)}
                </p>
            `;

        } else {

            donationDetails = `
                <p>
                    <strong>Item:</strong>
                    ${escapeReceiptHTML(donation.item_name)}
                </p>

                <p>
                    <strong>Category:</strong>
                    ${escapeReceiptHTML(donation.category)}
                </p>

                <p>
                    <strong>Quantity:</strong>
                    ${escapeReceiptHTML(donation.quantity)}
                    ${escapeReceiptHTML(donation.unit)}
                </p>
            `;
        }

        printWindow.document.write(`
            <!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">

                <title>Donation Receipt</title>

                <style>
                    body {
                        font-family: Arial, sans-serif;
                        padding: 35px;
                        color: #333;
                        background: #fff;
                    }

                    .receipt {
                        max-width: 650px;
                        margin: auto;
                        border: 2px solid #246b45;
                        padding: 30px;
                        border-radius: 10px;
                    }

                    h1 {
                        color: #184d32;
                        text-align: center;
                    }

                    h2 {
                        text-align: center;
                        color: #246b45;
                        border-bottom: 2px solid #246b45;
                        padding-bottom: 15px;
                    }

                    .receipt-number {
                        text-align: center;
                        font-weight: bold;
                        margin: 20px 0;
                    }

                    .details {
                        margin-top: 25px;
                        line-height: 1.8;
                    }

                    .thank-you {
                        text-align: center;
                        margin-top: 35px;
                        color: #246b45;
                    }

                    button {
                        display: block;
                        margin: 25px auto 0;
                        padding: 12px 25px;
                        background: #246b45;
                        color: white;
                        border: none;
                        border-radius: 5px;
                        cursor: pointer;
                    }

                    @media print {
                        body {
                            padding: 0;
                        }

                        .receipt {
                            border: 2px solid #246b45;
                        }

                        button {
                            display: none;
                        }
                    }
                </style>
            </head>

            <body>
                <div class="receipt">

                    <h1>Shrimatha Lakshaani Vridhashrama</h1>

                    <h2>Donation Receipt</h2>

                    <p class="receipt-number">
                        Receipt No:
                        ${escapeReceiptHTML(donation.receipt_no)}
                    </p>

                    <div class="details">

                        <p>
                            <strong>Donor:</strong>
                            ${escapeReceiptHTML(donation.donor_name)}
                        </p>

                        <p>
                            <strong>Donation Type:</strong>
                            ${escapeReceiptHTML(donation.donation_type)}
                        </p>

                        <p>
                            <strong>Donation Date:</strong>
                            ${escapeReceiptHTML(donation.donation_date)}
                        </p>

                        ${donationDetails}

                        <p>
                            <strong>Notes:</strong>
                            ${escapeReceiptHTML(donation.notes)}
                        </p>

                    </div>

                    <div class="thank-you">
                        <h3>Thank you for your generous contribution!</h3>
                        <p>Your support makes a difference.</p>
                    </div>

                    <button onclick="window.print()">
                        Print Receipt
                    </button>

                </div>
            </body>
            </html>
        `);

        printWindow.document.close();
    });

    // Search and filter donation records.
    function filterDonationHistory() {

        const searchText =
            searchDonation.value.toLowerCase().trim();

        const selectedType = filterDonationType.value;

        const filteredDonations = allDonationRecords.filter(donation => {

            const matchesSearch =
                donation.receipt_no.toLowerCase().includes(searchText) ||
                donation.donor_name.toLowerCase().includes(searchText) ||
                (donation.item_name || "").toLowerCase().includes(searchText);

            const matchesType =
                selectedType === "All" ||
                donation.donation_type === selectedType;

            return matchesSearch && matchesType;
        });

        displayDonationHistory(filteredDonations);
    }

    searchDonation.addEventListener(
        "input",
        filterDonationHistory
    );

    filterDonationType.addEventListener(
        "change",
        filterDonationHistory
    );

    loadDonationHistory();
}

/* ==========================================
   DONATION DASHBOARD
========================================== */

const totalDonorsElement = document.getElementById("totalDonors");

if (totalDonorsElement) {

    const totalAmountElement = document.getElementById("totalAmount");
    const monetaryCountElement = document.getElementById("monetaryCount");
    const physicalCountElement = document.getElementById("physicalCount");
    const recentDonationsBody = document.getElementById("recentDonationsBody");
    const dashboardMessage = document.getElementById("dashboardMessage");

    async function loadDonationDashboard() {

        recentDonationsBody.innerHTML =
            '<tr><td colspan="5">Loading donations...</td></tr>';

        try {

            // Fetch donor records and donation records.
            const [donorResponse, donationResponse] = await Promise.all([
                fetch("backend/get_donors.php"),
                fetch("backend/get_donations.php")
            ]);

            const donorData = await donorResponse.json();
            const donationData = await donationResponse.json();

            if (!donorResponse.ok || !donorData.success) {
                throw new Error("Unable to load donor information.");
            }

            if (!donationResponse.ok || !donationData.success) {
                throw new Error("Unable to load donation information.");
            }

            const donors = donorData.donors || [];
            const donations = donationData.donations || [];

            // Calculate dashboard statistics.
            const monetaryDonations = donations.filter(
                donation => donation.donation_type === "Monetary"
            );

            const physicalDonations = donations.filter(
                donation => donation.donation_type === "Physical"
            );

            const totalAmount = monetaryDonations.reduce(
                (sum, donation) => sum + Number(donation.amount || 0),
                0
            );

            // Update dashboard cards.
            totalDonorsElement.textContent = donors.length;

            totalAmountElement.textContent =
                "₹" + totalAmount.toLocaleString("en-IN", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                });

            monetaryCountElement.textContent =
                monetaryDonations.length;

            physicalCountElement.textContent =
                physicalDonations.length;

            // Display the latest five donations.
            const recentDonations = [...donations]
                .sort((a, b) => {
                    const dateA = new Date(a.created_at || a.donation_date);
                    const dateB = new Date(b.created_at || b.donation_date);
                    return dateB - dateA;
                })
                .slice(0, 5);

            recentDonationsBody.innerHTML = "";

            if (recentDonations.length === 0) {

                recentDonationsBody.innerHTML =
                    '<tr><td colspan="5">No donations recorded yet.</td></tr>';

            } else {

                recentDonations.forEach(donation => {

                    const row = document.createElement("tr");

                    let details = "";

                    if (donation.donation_type === "Monetary") {

                        details =
                            `₹${Number(donation.amount || 0).toFixed(2)} | ${donation.payment_method || "-"}`;

                    } else {

                        details =
                            `${donation.item_name || "-"} | ${donation.quantity || "-"} ${donation.unit || ""}`;

                    }

                    const values = [
                        donation.receipt_no,
                        donation.donor_name,
                        donation.donation_type,
                        details,
                        donation.donation_date
                    ];

                    values.forEach(value => {
                        const cell = document.createElement("td");
                        cell.textContent = value ?? "-";
                        row.appendChild(cell);
                    });

                    recentDonationsBody.appendChild(row);
                });
            }

            dashboardMessage.textContent = "";

        } catch (error) {

            dashboardMessage.textContent = error.message;
            dashboardMessage.className = "error";

            recentDonationsBody.innerHTML =
                '<tr><td colspan="5">Unable to load recent donations.</td></tr>';

            console.error("Dashboard error:", error);
        }
    }

    loadDonationDashboard();
}
