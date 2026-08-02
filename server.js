require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3000;

// =============================
// Middleware
// =============================
app.use(cors());
app.use(express.json());
app.use(express.static("public"));

// =============================
// MongoDB Connection
// =============================
mongoose.connect(process.env.MONGODB_URI)
.then(() => {
    console.log(" MongoDB Connected Successfully");
})
.catch((err) => {
    console.log("MongoDB Connection Error");
    console.log(err);
});

// =============================
// Contact Schema
// =============================
const ContactSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true
    },

    email: {
        type: String,
        required: true
    },

    message: {
        type: String,
        required: true
    },

    createdAt: {
        type: Date,
        default: Date.now
    }

});

const Contact = mongoose.model("Contact", ContactSchema);

// =============================
// Test Route
// =============================
app.get("/test", (req, res) => {

    res.json({
        success: true,
        message: "Server Working"
    });

});

// =============================
// Save Contact Message
// =============================
app.post("/api/contact", async (req, res) => {

    try {

        const { name, email, message } = req.body;

        if (!name || !email || !message) {

            return res.status(400).json({
                success: false,
                message: "Please fill all fields."
            });

        }

        const newContact = new Contact({
            name,
            email,
            message
        });

        await newContact.save();

        res.json({
            success: true,
            message: "Message Saved Successfully!"
        });

    } catch (err) {

        console.log(err);

        res.status(500).json({
            success: false,
            message: "Server Error"
        });

    }

});

// =============================
// Get All Messages
// =============================
app.get("/api/messages", async (req, res) => {

    try {

        const messages = await Contact.find().sort({ createdAt: -1 });

        res.json({
            success: true,
            messages: messages
        });

    } catch (err) {

        console.log(err);

        res.status(500).json({
            success: false,
            message: "Server Error"
        });

    }

});

// =============================
// Update Message
// =============================
app.put("/api/messages/:id", async (req, res) => {

    try {

        const { name, email, message } = req.body;

        await Contact.findByIdAndUpdate(
            req.params.id,
            {
                name,
                email,
                message
            },
            {
                new: true
            }
        );

        res.json({
            success: true,
            message: "Message Updated Successfully!"
        });

    } catch (err) {

        console.log(err);

        res.status(500).json({
            success: false,
            message: "Server Error"
        });

    }

});

// =============================
// Delete Message
// =============================
async function deleteMessage(id) {

    const result = await Swal.fire({
        title: "Delete Message?",
        text: "This action cannot be undone.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#d33",
        cancelButtonColor: "#3085d6",
        confirmButtonText: "Yes, Delete"
    });

    if (!result.isConfirmed) return;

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

}

// =============================
// Start Server
// =============================
app.listen(PORT, () => {

    console.log(`Server Running on http://localhost:${PORT}`);

});