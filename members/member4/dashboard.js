
// NGO DASHBOARD DATA

// Sample dashboard numbers
const donationCount = 0;
const resourceCount = 0;
const volunteerCount = 0;
const beneficiaryCount = 0;

// Display numbers on the dashboard
document.addEventListener("DOMContentLoaded", function () {

    const donationElement = document.getElementById("donationCount");
    const resourceElement = document.getElementById("resourceCount");
    const volunteerElement = document.getElementById("volunteerCount");
    const beneficiaryElement = document.getElementById("beneficiaryCount");

    if (donationElement) {
        donationElement.textContent = donationCount;
    }

    if (resourceElement) {
        resourceElement.textContent = resourceCount;
    }

    if (volunteerElement) {
        volunteerElement.textContent = volunteerCount;
    }

    if (beneficiaryElement) {
        beneficiaryElement.textContent = beneficiaryCount;
    }

});
