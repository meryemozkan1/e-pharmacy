const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    photo: {
      type: String,
      default: '',
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    discount: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    finalPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
    subtotal: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    items: {
      type: [orderItemSchema],
      required: true,
      validate: {
        validator: (items) => Array.isArray(items) && items.length > 0,
        message: 'Sipariş en az bir ürün içermelidir.',
      },
    },
    shippingInfo: {
      name: {
        type: String,
        required: [true, 'Teslimat adı zorunludur.'],
        trim: true,
      },
      email: {
        type: String,
        required: [true, 'Teslimat e-posta adresi zorunludur.'],
        trim: true,
        lowercase: true,
      },
      phone: {
        type: String,
        required: [true, 'Teslimat telefon numarası zorunludur.'],
        trim: true,
      },
      address: {
        type: String,
        required: [true, 'Teslimat adresi zorunludur.'],
        trim: true,
      },
    },
    paymentMethod: {
      type: String,
      enum: {
        values: ['Cash On Delivery', 'Bank'],
        message: 'Ödeme yöntemi "Cash On Delivery" veya "Bank" olmalıdır.',
      },
      required: [true, 'Ödeme yöntemi zorunludur.'],
    },
    totalItems: {
      type: Number,
      required: true,
      min: 1,
    },
    totalPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: ['Pending', 'Confirmed', 'Shipped', 'Completed', 'Cancelled'],
      default: 'Pending',
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

module.exports = mongoose.model('Order', orderSchema);

