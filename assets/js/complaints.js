// ==========================================
// COMPLAINT CENTRE MODULE
// ==========================================

const complaintForm = document.getElementById("complaintForm");
// complaints.js
const complaintTableBody = document.getElementById("complaintsTable");
const searchComplaint = document.getElementById("searchInput");

let complaints = JSON.parse(localStorage.getItem("complaints")) || [];

let editIndex = -1;

// ==========================================
// DISPLAY COMPLAINTS
// ==========================================

function displayComplaints(data = complaints) {

    complaintTableBody.innerHTML = "";

    if (data.length === 0) {

        complaintTableBody.innerHTML = `
            <tr>
                <td colspan="6" style="text-align:center;">
                    No complaints submitted yet.
                </td>
            </tr>
        `;

        return;

    }

    data.forEach((complaint, index) => {

        complaintTableBody.innerHTML += `

            <tr>

                <td>${complaint.title}</td>

                <td>${complaint.department}</td>

                <td>${complaint.location}</td>

                <td>

                    <span class="priority ${complaint.priority.toLowerCase()}">

                        ${complaint.priority}

                    </span>

                </td>

                <td>

                    <span class="status pending">

                        Pending

                    </span>

                </td>

                <td>

                    <button
                        class="edit-btn"
                        onclick="editComplaint(${index})">

                        Edit

                    </button>

                    <button
                        class="delete-btn"
                        onclick="deleteComplaint(${index})">

                        Delete

                    </button>

                </td>

            </tr>

        `;

    });

}

// ==========================================
// SAVE COMPLAINT
// ==========================================

complaintForm.addEventListener("submit", function (e) {

    e.preventDefault();

    const complaint = {

        title: document.getElementById("title").value,

        department: document.getElementById("department").value,

        location: document.getElementById("location").value,

        priority: document.getElementById("priority").value,

        description: document.getElementById("description").value

    };

    if (editIndex === -1) {

        complaints.push(complaint);

    } else {

        complaints[editIndex] = complaint;

        editIndex = -1;

    }

    localStorage.setItem(

        "complaints",

        JSON.stringify(complaints)

    );

    complaintForm.reset();

    displayComplaints();

});

// ==========================================
// DELETE COMPLAINT
// ==========================================

function deleteComplaint(index) {

    if (confirm("Delete this complaint?")) {

        complaints.splice(index, 1);

        localStorage.setItem(

            "complaints",

            JSON.stringify(complaints)

        );

        displayComplaints();

    }

}

// ==========================================
// EDIT COMPLAINT
// ==========================================

function editComplaint(index) {

    const complaint = complaints[index];

    document.getElementById("title").value = complaint.title;

    document.getElementById("department").value = complaint.department;

    document.getElementById("location").value = complaint.location;

    document.getElementById("priority").value = complaint.priority;

    document.getElementById("description").value = complaint.description;

    editIndex = index;

    window.scrollTo({

        top: 0,

        behavior: "smooth"

    });

}

// ==========================================
// SEARCH COMPLAINTS
// ==========================================

searchComplaint.addEventListener("keyup", function () {

    const keyword = this.value.toLowerCase();

    const filtered = complaints.filter(complaint =>

        complaint.title.toLowerCase().includes(keyword) ||

        complaint.department.toLowerCase().includes(keyword) ||

        complaint.location.toLowerCase().includes(keyword)

    );

    displayComplaints(filtered);

});

// ==========================================
// INITIALIZE
// ==========================================

displayComplaints();