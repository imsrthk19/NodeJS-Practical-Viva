import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import auth from "../middleware/auth.js";
import sendEmail from "../utils/sendEmail.js";

const router = express.Router();

router.post("/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;
        const hash = await bcrypt.hash(password, 10);
        const otp = Math.floor(100000 + Math.random() * 900000);
        const user = new User({
            name,
            email,
            passwordHash: hash,
            otp,
            otpExpiry: Date.now() + 5 * 60 * 1000 // 5 min
        });

        await user.save();
        await sendEmail(email, otp);
        res.send("User registered. Check email for OTP.");

    } catch (err) {
        res.status(400).send(err.message);
    }
});


router.post("/verify-otp", async (req, res) => {
    try {
        const { email, otp } = req.body;
        const user = await User.findOne({ email });
        if (!user) return res.send("User not found");
        if (user.otp !== otp) return res.send("Invalid OTP");
        if (user.otpExpiry < Date.now())
            return res.send("OTP expired");
        user.isVerified = true;
        user.otp = null;
        user.otpExpiry = null;
        await user.save();
        res.send("Account verified successfully");

    } catch (err) {
        res.send(err.message);
    }
});

router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if (!user) return res.send("User not found");
        if (!user.isVerified)
            return res.send("Please verify OTP first");

        const valid = await bcrypt.compare(password, user.passwordHash);
        if (!valid) return res.send("Invalid password");

        const token = jwt.sign(
            { id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        res.json({ token });

    } catch (err) {
        res.send(err.message);
    }
});


router.get("/profile", auth, async (req, res) => {
    const user = await User.findById(req.user.id).select("-passwordHash");
    res.send(user);
});

export default router;