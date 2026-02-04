import mongoose from 'mongoose';

const orderBookSchema = new mongoose.Schema({
    bookId: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
    quantity: { type: Number, required: true, min: 1 }
}, { _id: false });

const orderSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    books: { type: [orderBookSchema], required: true },
    totalPrice: { type: Number, required: true, min: 0 },
    pointsUsed: { type: Number, default: 0, min: 0 },
    status: { type: String, enum: ['Pending', 'Shipped', 'Delivered', 'Completed'], default: 'Pending' }
}, { timestamps: true });

export default mongoose.model('Order', orderSchema);