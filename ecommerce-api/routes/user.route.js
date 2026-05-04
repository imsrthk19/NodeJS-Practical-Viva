import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import auth from "../middleware/auth.js";

const router = express.Router();

router.post("/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        const hash = await bcrypt.hash(password, 10);

        const user = new User({
            name,
            email,
            passwordHash: hash
        });

        await user.save();
        res.send("User Registered Successfully");

    } catch (err) {
        res.status(400).send(err.message);
    }
});

router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user) return res.send("User not found");

        const valid = await bcrypt.compare(password, user.passwordHash);
        if (!valid) return res.send("Invalid password");

        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET
        );

        res.json({ token });

    } catch (err) {
        res.send(err.message);
    }
});

router.post("/logout", (req, res) => {
    res.send("Logout successful (delete token from client)");
});

router.get("/", async (req, res) => {
    const users = await User.find().select("-passwordHash");
    res.send(users);
});

router.get("/:id", async (req, res) => {
    const user = await User.findById(req.params.id).select("-passwordHash");
    res.send(user);
});

router.put("/:id", auth, async (req, res) => {
    try {
        const updatedUser = await User.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        ).select("-passwordHash");

        res.send(updatedUser);
    } catch (err) {
        res.send(err.message);
    }
});

router.delete("/:id", auth, async (req, res) => {
    try {
        await User.findByIdAndDelete(req.params.id);
        res.send("User Deleted Successfully");
    } catch (err) {
        res.send(err.message);
    }
});

export default router;