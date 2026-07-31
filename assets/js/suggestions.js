// ==========================================
// SUGGESTION BOX MODULE
// ==========================================

const suggestionForm = document.getElementById("suggestionForm");
const suggestionTableBody = document.getElementById("suggestionsTable");
const searchSuggestion = document.getElementById("searchInput");

let suggestions = JSON.parse(localStorage.getItem("suggestions")) || [];
let editIndex = -1;

function displaySuggestions(data = suggestions) {
    if (!suggestionTableBody) return;

    suggestionTableBody.innerHTML = "";

    if (data.length === 0) {
        suggestionTableBody.innerHTML = `
            <tr>
                <td colspan="5" style="text-align:center;">No suggestions submitted yet.</td>
            </tr>
        `;
        return;
    }

    data.forEach((suggestion, index) => {
        suggestionTableBody.innerHTML += `
            <tr>
                <td>${suggestion.title || "-"}</td>
                <td>${suggestion.category || "-"}</td>
                <td>${suggestion.name || suggestion.email || "Anonymous"}</td>
                <td>
                    <span class="status pending">Under Review</span>
                </td>
                <td>
                    <button class="edit-btn" onclick="editSuggestion(${index})">Edit</button>
                    <button class="delete-btn" onclick="deleteSuggestion(${index})">Delete</button>
                </td>
            </tr>
        `;
    });
}

if (suggestionForm) {
    suggestionForm.addEventListener("submit", function (e) {
        e.preventDefault();

        const suggestion = {
            name: document.getElementById("name")?.value.trim() || "Anonymous",
            email: document.getElementById("email")?.value.trim() || "",
            category: document.getElementById("category")?.value || "",
            title: document.getElementById("title")?.value.trim() || "",
            description: document.getElementById("description")?.value.trim() || ""
        };

        if (editIndex === -1) {
            suggestions.push(suggestion);
        } else {
            suggestions[editIndex] = suggestion;
            editIndex = -1;
        }

        localStorage.setItem("suggestions", JSON.stringify(suggestions));
        suggestionForm.reset();
        displaySuggestions();
    });
}

function deleteSuggestion(index) {
    if (confirm("Delete this suggestion?")) {
        suggestions.splice(index, 1);
        localStorage.setItem("suggestions", JSON.stringify(suggestions));
        displaySuggestions();
    }
}

function editSuggestion(index) {
    const suggestion = suggestions[index];
    if (!suggestion) return;

    const nameField = document.getElementById("name");
    const emailField = document.getElementById("email");
    const categoryField = document.getElementById("category");
    const titleField = document.getElementById("title");
    const descriptionField = document.getElementById("description");

    if (nameField) nameField.value = suggestion.name || "";
    if (emailField) emailField.value = suggestion.email || "";
    if (categoryField) categoryField.value = suggestion.category || "";
    if (titleField) titleField.value = suggestion.title || "";
    if (descriptionField) descriptionField.value = suggestion.description || "";

    editIndex = index;
    window.scrollTo({ top: 0, behavior: "smooth" });
}

if (searchSuggestion) {
    searchSuggestion.addEventListener("keyup", function () {
        const keyword = this.value.toLowerCase();
        const filtered = suggestions.filter(suggestion =>
            (suggestion.title || "").toLowerCase().includes(keyword) ||
            (suggestion.category || "").toLowerCase().includes(keyword) ||
            (suggestion.name || "").toLowerCase().includes(keyword)
        );

        displaySuggestions(filtered);
    });
}

displaySuggestions();