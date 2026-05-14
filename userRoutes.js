const express = require('express');
const router = express.Router();
const User = require('../Models/userSchema.js');
const Society = require('../Models/societySchema.js');
const { generateToken, verifyToken } = require('../auth.js');
const bcrypt = require('bcrypt');

router.post('/register', async (req, res) => {
    const data = req.body;
    try {
        const user = new User(data);
        user.password = await bcrypt.hash(user.password, 10);
        const response = await user.save();
        res.status(200).json(response);
    }
    catch (error) {
        if (error.name === 'ValidationError') {
            const msg = Object.values(error.errors).map(v => v.message);
            return res.status(400).json({ message: "Validation Error", msg: msg })
        }
        if (error.code === 11000) {
            return res.status(409).json({ message: "Duplication error", error: "This email is already registred" })
        }
        res.status(500).json({ error: "internal server error" });
    }
});

router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await User.findOne({ email: email });
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        //Comapring Password
        const passMatch = await bcrypt.compare(password, user.password);
        if (!passMatch) {
            return res.status(401).json({ message: "Invalid password" });
        }
        const payload = {
            id: user._id,
            role: user.role
        };
        const token = generateToken(payload);
        res.cookie("token", token, {
            expires: new Date(Date.now() + 60 * 60 * 1000),
            httpOnly: true,
            secure: false
        });

        res.status(200).json({ message: "Login Success" });

    }
    catch (error) {
        res.status(400).json({ error: error.message })
    }
});

router.get('/profile', verifyToken, async (req, res) => {
    try {
        const user = await User.findOne({ _id: req.user.id }).populate("society", "_id name description");
        res.status(200).json(user);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.post('/logout', verifyToken, (req, res) => {
    res.clearCookie("token");
    res.status(200).json({ message: "Logout Success" });
});

router.put('/updatePassword', verifyToken, async (req, res) => {
    try {
        const { oldPassword, newPassword } = req.body;

        // Validation
        if (!oldPassword || !newPassword) {
            return res.status(400).json({ error: "oldPassword and newPassword are required" });
        }

        const user = await User.findOne({ _id: req.user.id });
        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }

        const passMatch = await bcrypt.compare(oldPassword, user.password);
        if (!passMatch) {
            return res.status(401).json({ message: "Invalid password" });
        }
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        user.password = hashedPassword;
        const response = await user.save();
        console.log("Updated Password.");
        res.status(200).json({ message: "Password updated successfully" });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
})

router.put('/updateProfile', verifyToken, async (req, res) => {
    try {
        const { name, email, phone, gender, age, society } = req.body; // Extract only safe fields

        // Only update fields that are actually present
        const updates = {};
        if (name) updates.name = name;
        if (email) updates.email = email;
        if (phone) updates.phone = phone;
        if (gender) updates.gender = gender;
        if (age) updates.age = age;
        if (society) updates.society = society;

        const response = await User.findByIdAndUpdate(
            { _id: req.user.id },
            updates,
            { new: true, runValidators: true }
        );

        res.status(200).json(response);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.delete('/deleteProfile', verifyToken, async (req, res) => {
    try {
        const response = await User.findByIdAndDelete({ _id: req.user.id });
        res.status(200).json(response);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.get('/allUsers', verifyToken, async (req, res) => {
    try {
        if (req.user.role.toLowerCase() !== "admin") {
            return res.status(403).json({ message: "Unauthorized" });
        }
        const users = await User.find().populate("society", "name");
        res.status(200).json(users);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});

//Query Parameter
router.delete('/deleteUser', verifyToken, async (req, res) => {
    try {
        if (req.user.role.toLowerCase() !== "admin") {
            return res.status(403).json({ message: "Unauthorized" });
        }
        const id = req.query.id;
        if (!id) {
            return res.status(400).json({ message: "User ID is required" });
        }
        const response = await User.findByIdAndDelete(id);
        if (!response) {
            return res.status(404).json({ message: "User not found" });
        }
        res.status(200).json({ message: "User Deleted by Admin Successfully", data: response });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});

//Parameterised query
router.get('/getSpecificRole/:role', verifyToken, async (req, res) => {
    try {
        if (req.user.role.toLowerCase() !== "admin") {
            return res.status(403).json({ message: "Unauthorized" });
        }
        const role = req.params.role;
        const validRoles = ["Organizer", "Attendee", "Admin"];
        if (!validRoles.includes(role)) {
            return res.status(400).json({ message: "Invalid Role" });
        }
        const users = await User.find({ role: role }).populate("society", "name");
        res.status(200).json(users);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.get('/getSpecificSocietyMembers/:society', verifyToken, async (req, res) => {
    try {
        if (req.user.role.toLowerCase() !== "admin") {
            return res.status(403).json({ message: "Unauthorized" });
        }
        const societyID = req.params.society;
        const users = await User.find({ society: societyID });
        const societyData = await Society.findById(societyID);
        if (!societyData) {
            return res.status(404).json({ message: "Society not found" });
        }
        res.status(200).json({ societyData, users });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});



module.exports = router;