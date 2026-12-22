require("dotenv").config();

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const Item = require("./Item");

const app = express();

app.use(cors());
app.use(express.json());

// GET all items
app.get("/items", async (req, res) => {
    try {
        const items = await Item.find();
        res.json(items);
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: error.message });
    }
});

// POST a new item
app.post("/items", async (req, res) => {
    try {
        console.log("Received data:", req.body);

        const newItem = new Item(req.body);

        await newItem.save();

        console.log("Item saved successfully!");

        res.send("New item added successfully!");

    } catch (error) {
        console.log("POST ERROR:", error);
        res.status(500).json({ message: error.message });
    }
});
// DELETE an item
app.delete("/items/:id", async (req, res) => {
    try {
        console.log("Deleting ID:", req.params.id);

        const deletedItem = await Item.findByIdAndDelete(req.params.id);

        console.log("Deleted item:", deletedItem);

        if (!deletedItem) {
            return res.status(404).json({
                message: "Item not found"
            });
        }

        res.json({
            message: "Item deleted successfully!"
        });

    } catch (error) {
        console.log("DELETE ERROR:", error);

        res.status(500).json({
            message: error.message
        });
    }
});

// UPDATE an item
app.put("/items/:id", async (req, res) => {
    try {
        const updatedItem = await Item.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!updatedItem) {
            return res.status(404).json({
                message: "Item not found"
            });
        }

        res.json({
            message: "Item updated successfully!",
            item: updatedItem
        });

    } catch (error) {
        console.log("UPDATE ERROR:", error);
        res.status(500).json({
            message: error.message
        });
    }
});
// Connect database, then start server
mongoose.connect(process.env.MONGO_URI)
.then(() => {
    console.log("MongoDB connected successfully!");

    app.listen(3000, () => {
        console.log("Server running on port 3000");
    });
})
.catch(error => {
    console.log("MongoDB connection error:", error);
});