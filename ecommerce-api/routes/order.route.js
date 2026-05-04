const router = require("express").Router();
const Order = require("../models/Order");
const Product = require("../models/Product");
const auth = require("../middleware/auth");

async function calculateTotal(products){
    let total = 0;

    for(let item of products){
        const product = await Product.findById(item.productId);

        if(product.stock < item.quantity){
            throw new Error("Out of stock");
        }

        total += product.price * item.quantity;

        product.stock -= item.quantity;
        await product.save();
    }

    return total;
}

// Place Order
router.post("/", auth, async (req, res)=>{
    try{
        const total = await calculateTotal(req.body.products);

        const order = new Order({
            userId: req.user.id,
            products: req.body.products,
            totalAmount: total
        });

        await order.save();
        res.send(order);

    } catch(err){
        res.send(err.message);
    }
});

router.get("/", auth, async (req, res)=>{
    const orders = await Order.find({ userId: req.user.id });
    res.send(orders);
});

module.exports = router;