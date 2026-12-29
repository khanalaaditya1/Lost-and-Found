
let API_URL = "https://lost-and-found-fwst.onrender.com";

let items = [];

let container = document.querySelector("#itemsContainer");
let searchInput = document.querySelector("#searchInput");
let searchBtn = document.querySelector("#searchBtn");
let filterButtons = document.querySelectorAll(".filter-btn");
let reportForm = document.querySelector("#reportForm");

let currentFilter = "all";

// Display items
function displayItems(data) {
    container.innerHTML = "";

    if (data.length === 0) {
        container.innerHTML = "<p>No items found.</p>";
        return;
    }

    data.forEach(function(item) {
        let card = document.createElement("div");
        card.className = "item-card";

        let icon = item.status === "lost" ? "🔍" : "📦";

        let image = document.createElement("div");
        image.className = "item-image";
        image.textContent = icon;

        let status = document.createElement("span");
        status.className = "status " + item.status;
        status.textContent = (item.status || "unknown").toUpperCase();

        let heading = document.createElement("h3");
        heading.textContent = item.name;

        let location = document.createElement("p");
        location.textContent = "📍 " + item.location + ", Nepal";

        let description = document.createElement("p");
        description.textContent = item.description;

        card.appendChild(image);
        card.appendChild(status);
        card.appendChild(heading);
        card.appendChild(location);
        card.appendChild(description);

        // Delete button
        let deleteBtn = document.createElement("button");

        deleteBtn.textContent = "Delete";
        deleteBtn.className = "delete-btn";

        deleteBtn.addEventListener("click", function() {
            deleteItem(item._id);
        });

        card.appendChild(deleteBtn);

        // Edit button
        let editBtn = document.createElement("button");

        editBtn.textContent = "Edit";
        editBtn.className = "edit-btn";

        editBtn.addEventListener("click", function() {
            editItem(item);
        });

        card.appendChild(editBtn);

        container.appendChild(card);
    });
}


// Search and Filter Items
function updateItems() {
    let searchValue = searchInput.value.toLowerCase();

    let filteredItems = items.filter(function(item) {

        let matchesSearch =
            (item.name || "").toLowerCase().includes(searchValue) ||
            (item.location || "").toLowerCase().includes(searchValue);

        let matchesFilter =
            currentFilter === "all" ||
            item.status === currentFilter;

        return matchesSearch && matchesFilter;
    });

    displayItems(filteredItems);
}


// Delete Item
function deleteItem(id) {

    fetch(`${API_URL}/items/${id}`, {
        method: "DELETE"
    })

    .then(response => {
        if (!response.ok) {
            throw new Error("Could not delete item");
        }

        return response.json();
    })

    .then(data => {
        alert(data.message);

        return fetch(`${API_URL}/items`);
    })

    .then(response => response.json())

    .then(data => {
        items = data;
        updateItems();
    })

    .catch(error => {
        console.log("Delete error:", error);
        alert(error.message);
    });
}


// Edit Item
function editItem(item) {

    let newName = prompt("Enter new item name:", item.name);
    if (newName === null) return;

    let newStatus = prompt("Enter status (lost/found):", item.status);
    if (newStatus === null) return;

    let newLocation = prompt("Enter new location:", item.location);
    if (newLocation === null) return;

    let newDescription = prompt("Enter new description:", item.description);
    if (newDescription === null) return;

    let updatedItem = {
        name: newName.trim(),
        status: newStatus.trim().toLowerCase(),
        location: newLocation.trim(),
        description: newDescription.trim()
    };

    if (
        !updatedItem.name ||
        !updatedItem.location ||
        !updatedItem.description ||
        !["lost", "found"].includes(updatedItem.status)
    ) {
        alert("Please enter valid information!");
        return;
    }

    fetch(`${API_URL}/items/${item._id}`, {
        method: "PUT",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify(updatedItem)
    })

    .then(response => {
        if (!response.ok) {
            throw new Error("Could not update item");
        }

        return response.json();
    })

    .then(data => {
        alert(data.message);

        return fetch(`${API_URL}/items`);
    })

    .then(response => response.json())

    .then(data => {
        items = data;
        updateItems();
    })

    .catch(error => {
        console.log("Update error:", error);
        alert(error.message);
    });
}


// Search Button
searchBtn.addEventListener("click", function() {
    updateItems();
});


// Search using Enter
searchInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        updateItems();
    }
});


// Filter Buttons
filterButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        currentFilter = button.dataset.filter;

        filterButtons.forEach(function(btn) {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        updateItems();
    });
});


// Report New Item
reportForm.addEventListener("submit", function(event) {

    event.preventDefault();

    let name = document.querySelector("#itemName").value.trim();
    let status = document.querySelector("#itemStatus").value;
    let location = document.querySelector("#itemLocation").value.trim();
    let description = document.querySelector("#itemDescription").value.trim();

    let newItem = {
        name: name,
        status: status,
        location: location,
        description: description
    };

    fetch(`${API_URL}/items`, {
        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify(newItem)
    })

    .then(response => {
        if (!response.ok) {
            throw new Error("Failed to submit item");
        }

        return response.text();
    })

    .then(data => {

        alert(data);

        reportForm.reset();

        return fetch(`${API_URL}/items`);
    })

    .then(response => response.json())

    .then(data => {
        items = data;
        updateItems();
    })

    .catch(error => {
        console.log("Error:", error);
        alert("Something went wrong. Please try again.");
    });

});


// Load Items from Backend
fetch(`${API_URL}/items`)

    .then(response => {
        if (!response.ok) {
            throw new Error("Could not load items");
        }

        return response.json();
    })

    .then(data => {
        items = data;
        updateItems();
    })

    .catch(error => {
        console.log("Error:", error);
    });
