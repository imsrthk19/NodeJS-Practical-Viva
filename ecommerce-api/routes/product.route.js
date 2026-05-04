const router = require("express").Router();
const Product = require("../models/Product");
const auth = require("../middleware/auth");
const role = require("../middleware/role");

router.post("/", auth, role("admin"), async (req, res)=>{
    const product = new Product(req.body);
    await product.save();
    res.send(product);
});

router.put("/:id", auth, role("admin"), async (req, res)=>{
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.send(product);
});

router.delete("/:id", auth, role("admin"), async (req, res)=>{
    await Product.findByIdAndDelete(req.params.id);
    res.send("Deleted");
});

router.get("/", async (req, res)=>{
    const products = await Product.find();
    res.send(products);
});

module.exports = router;