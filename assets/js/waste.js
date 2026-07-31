// ==========================================
// WASTE REPORTING MODULE
// ==========================================

const wasteForm = document.getElementById("wasteForm");
const reportTableBody = document.getElementById("reportTable");
const searchInput = document.getElementById("searchInput");

let reports = JSON.parse(localStorage.getItem("wasteReports")) || [];
let editIndex = -1;

function displayReports(data = reports) {
    if (!reportTableBody) return;

    reportTableBody.innerHTML = "";

    if (data.length === 0) {
        reportTableBody.innerHTML = `
            <tr>
                <td colspan="6" style="text-align:center;">No waste reports submitted yet.</td>
            </tr>
        `;
        return;
    }

    data.forEach((report, index) => {
        reportTableBody.innerHTML += `
            <tr>
                <td>${report.name || "Unknown"}</td>
                <td>${report.category || "-"}</td>
                <td>${report.priority || "Low"}</td>
                <td>${report.location || "-"}</td>
                <td><span class="status pending">Pending</span></td>
                <td>
                    <button class="edit-btn" onclick="editReport(${index})">Edit</button>
                    <button class="delete-btn" onclick="deleteReport(${index})">Delete</button>
                </td>
            </tr>
        `;
    });
}

if (wasteForm) {
    wasteForm.addEventListener("submit", function (e) {
        e.preventDefault();

        const name = document.getElementById("name")?.value?.trim() || "";
        const phone = document.getElementById("phone")?.value?.trim() || "";
        const category = document.getElementById("category")?.value || "";
        const priority = document.getElementById("priority")?.value || "Low";
        const location = document.getElementById("location")?.value?.trim() || "";
        const description = document.getElementById("description")?.value?.trim() || "";

        if (!name || !category || !location || !description) {
            alert("Please complete the required fields.");
            return;
        }

        const report = { name, phone, category, priority, location, description };

        if (editIndex === -1) {
            reports.push(report);
        } else {
            reports[editIndex] = report;
            editIndex = -1;
        }

        localStorage.setItem("wasteReports", JSON.stringify(reports));
        wasteForm.reset();
        displayReports();
    });
}

function deleteReport(index) {
    if (confirm("Delete this report?")) {
        reports.splice(index, 1);
        localStorage.setItem("wasteReports", JSON.stringify(reports));
        displayReports();
    }
}

function editReport(index) {
    const report = reports[index];
    if (!report) return;

    document.getElementById("name").value = report.name || "";
    document.getElementById("phone").value = report.phone || "";
    document.getElementById("category").value = report.category || "";
    document.getElementById("priority").value = report.priority || "Low";
    document.getElementById("location").value = report.location || "";
    document.getElementById("description").value = report.description || "";

    editIndex = index;
    window.scrollTo({ top: 0, behavior: "smooth" });
}

if (searchInput) {
    searchInput.addEventListener("keyup", function () {
        const keyword = this.value.toLowerCase();
        const filtered = reports.filter(report =>
            (report.name || "").toLowerCase().includes(keyword) ||
            (report.category || "").toLowerCase().includes(keyword) ||
            (report.location || "").toLowerCase().includes(keyword)
        );

        displayReports(filtered);
    });
}

displayReports();