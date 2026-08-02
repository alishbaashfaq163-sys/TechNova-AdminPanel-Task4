let allMessages = [];

// Check Login
if (localStorage.getItem("admin") !== "true") {
    window.location.href = "login.html";
}

console.log("Admin Page Loaded");

// =========================
// Load Messages
// =========================
async function loadMessages() {

    console.log("Loading messages...");

    try {

        const response = await fetch("/api/messages");
        const data = await response.json();

        console.log("API Response:", data);

        if (data.success) {

            allMessages = data.messages;

            const total = document.getElementById("totalMessages");
            const today = new Date().toDateString();

const todayCount = allMessages.filter(msg =>
    new Date(msg.createdAt).toDateString() === today
).length;

document.getElementById("todayMessages").innerText = todayCount;
            if (total) {
                total.innerText = allMessages.length;
            }

            displayMessages(allMessages);

        }

    } catch (err) {

        console.log("Load Error:", err);

    }

}

// =========================
// Display Messages
// =========================
function displayMessages(messages) {

    const table = document.getElementById("messageTable");

    table.innerHTML = "";

    messages.forEach((msg) => {

        table.innerHTML += `
        <tr>
            <td>${msg.name}</td>
            <td>${msg.email}</td>
            <td>${msg.message}</td>
            <td>${new Date(msg.createdAt).toLocaleString()}</td>

            <td>

                <button
    onclick="editMessage('${msg._id}','${msg.name}','${msg.email}','${msg.message}')"
    style="
        background:#28a745;
        color:white;
        border:none;
        padding:8px 15px;
        border-radius:5px;
        cursor:pointer;
        margin-right:5px;
    ">
    ✏️ Edit
</button>

<button
    onclick="deleteMessage('${msg._id}')"
    style="
        background:#dc3545;
        color:white;
        border:none;
        padding:8px 15px;
        border-radius:5px;
        cursor:pointer;
    ">
    🗑 Delete
</button>

            </td>

        </tr>
        `;

    });

}

// =========================
// Delete Message
// =========================
async function deleteMessage(id) {

    const result = await Swal.fire({

        title: "Delete Message?",
        text: "You won't be able to recover this message!",
        icon: "warning",

        showCancelButton: true,

        confirmButtonColor: "#d33",
        cancelButtonColor: "#3085d6",

        confirmButtonText: "Yes, Delete"

    });

    if (!result.isConfirmed) return;

    try {

        const response = await fetch(`/api/messages/${id}`, {
            method: "DELETE"
        });

        const data = await response.json();

        Swal.fire({

            icon: "success",
            title: "Deleted!",
            text: data.message

        });

        loadMessages();

    } catch (error) {

        Swal.fire({

            icon: "error",
            title: "Error",
            text: "Unable to delete message."

        });

    }

}

// =========================
// Edit Message
// =========================
async function editMessage(id, name, email, message) {

    const newName = prompt("Enter Name", name);
    if (newName === null) return;

    const newEmail = prompt("Enter Email", email);
    if (newEmail === null) return;

    const newMessage = prompt("Enter Message", message);
    if (newMessage === null) return;

    const response = await fetch(`/api/messages/${id}`, {

        method: "PUT",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify({
            name: newName,
            email: newEmail,
            message: newMessage
        })

    });

    const data = await response.json();

    Swal.fire({

    icon: "success",
    title: "Updated Successfully!",
    text: data.message,
    confirmButtonColor: "#3085d6"

});

    loadMessages();

}

// =========================
// Search
// =========================
function searchMessages() {

    const keyword = document.getElementById("searchBox").value.toLowerCase();

    const filtered = allMessages.filter(msg =>
        msg.name.toLowerCase().includes(keyword) ||
        msg.email.toLowerCase().includes(keyword)
    );

    displayMessages(filtered);

}

// =========================
// Logout
// =========================
function logout() {

    localStorage.removeItem("admin");
    window.location.href = "login.html";

}

// =========================
// Start
// =========================
loadMessages();
// =========================
// Export PDF
// =========================

function exportPDF() {

    const { jsPDF } = window.jspdf;

    const doc = new jsPDF();

    doc.text("TechNova Contact Messages", 14, 15);

    const rows = allMessages.map(msg => [

        msg.name,
        msg.email,
        msg.message,
        new Date(msg.createdAt).toLocaleString()

    ]);

    doc.autoTable({

        head: [["Name", "Email", "Message", "Date"]],
        body: rows,
        startY: 25

    });

    doc.save("TechNova_Messages.pdf");

}
// =========================
// Export Excel (CSV)
// =========================

function exportCSV() {

    let csv = "Name,Email,Message,Date\n";

    allMessages.forEach((msg) => {

        csv += `"${msg.name}","${msg.email}","${msg.message}","${new Date(msg.createdAt).toLocaleString()}"\n`;

    });

    const blob = new Blob([csv], {
        type: "text/csv"
    });

    const url = window.URL.createObjectURL(blob);

    const a = document.createElement("a");

    a.href = url;
    a.download = "TechNova_Messages.csv";

    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    window.URL.revokeObjectURL(url);

}