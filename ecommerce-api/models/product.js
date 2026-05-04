import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
    name: String,
    price: Number,
    stock: Number,
    category: String
});

module.exports = mongoose.model("Product", productSchema);