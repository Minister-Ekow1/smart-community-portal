// ==========================================
// LOST & FOUND MODULE
// ==========================================

const itemForm = document.getElementById("lostFoundForm");
const itemTableBody = document.getElementById("itemsTable");
const searchItem = document.getElementById("searchInput");

let items = JSON.parse(localStorage.getItem("lostFoundItems")) || [];
let editIndex = -1;

// ==========================================
// DISPLAY ITEMS
// ==========================================

function displayItems(data = items) {

    itemTableBody.innerHTML = "";

    if (data.length === 0) {

        itemTableBody.innerHTML = `
            <tr>
                <td colspan="6" style="text-align:center;">
                    No items available.
                </td>
            </tr>
        `;

        return;

    }

    data.forEach((item, index) => {

        itemTableBody.innerHTML += `

        <tr>

            <td>${item.name}</td>

            <td>

                <span class="status ${item.status.toLowerCase()}">

                    ${item.status}

                </span>

            </td>

            <td>${item.category}</td>

            <td>${item.location}</td>

            <td>${item.date}</td>

            <td>

                <button
                    class="edit-btn"
                    onclick="editItem(${index})">

                    Edit

                </button>

                <button
                    class="delete-btn"
                    onclick="deleteItem(${index})">

                    Delete

                </button>

            </td>

        </tr>

        `;

    });

}

// ==========================================
// SAVE ITEM
// ==========================================

itemForm.addEventListener("submit", function (e) {

    e.preventDefault();

    const item = {

        name: document.getElementById("name").value,

        status: document.getElementById("status").value,

        category: document.getElementById("category").value,

        location: document.getElementById("location").value,

        date: document.getElementById("date").value,

        contact: document.getElementById("phone").value,

        description: document.getElementById("description").value

    };

    if (editIndex === -1) {

        items.push(item);

    } else {

        items[editIndex] = item;

        editIndex = -1;

    }

    localStorage.setItem(

        "lostFoundItems",

        JSON.stringify(items)

    );

    itemForm.reset();

    displayItems();

});

// ==========================================
// DELETE ITEM
// ==========================================

function deleteItem(index) {

    if (confirm("Delete this item?")) {

        items.splice(index, 1);

        localStorage.setItem(

            "lostFoundItems",

            JSON.stringify(items)

        );

        displayItems();

    }

}

// ==========================================
// EDIT ITEM
// ==========================================

function editItem(index) {

    const item = items[index];

    document.getElementById("name").value = item.name;

    document.getElementById("status").value = item.status;

    document.getElementById("category").value = item.category;

    document.getElementById("location").value = item.location;

    document.getElementById("date").value = item.date;

    document.getElementById("phone").value = item.contact;

    document.getElementById("description").value = item.description;

    editIndex = index;

    window.scrollTo({

        top: 0,

        behavior: "smooth"

    });

}

// ==========================================
// SEARCH ITEMS
// ==========================================

searchItem.addEventListener("keyup", function () {

    const keyword = this.value.toLowerCase();

    const filtered = items.filter(item =>

        item.name.toLowerCase().includes(keyword) ||

        item.category.toLowerCase().includes(keyword) ||

        item.location.toLowerCase().includes(keyword) ||

        item.status.toLowerCase().includes(keyword)

    );

    displayItems(filtered);

});

// ==========================================
// INITIALIZE
// ==========================================

displayItems();