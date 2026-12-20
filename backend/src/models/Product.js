const mongoose = require('mongoose');
const { calculateFinalPrice } = require('../utils/helpers');

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Ürün adı zorunludur.'],
      trim: true,
    },
    photo: {
      type: String,
      default: '',
      trim: true,
    },
    suppliers: {
      type: String,
      required: [true, 'Tedarikçi bilgisi zorunludur.'],
      trim: true,
    },
    stock: {
      type: Number,
      required: [true, 'Stok bilgisi zorunludur.'],
      min: [0, 'Stok negatif olamaz.'],
      default: 0,
    },
    price: {
      type: Number,
      required: [true, 'Fiyat bilgisi zorunludur.'],
      min: [0, 'Fiyat negatif olamaz.'],
    },
    discount: {
      type: Number,
      min: [0, 'İndirim oranı negatif olamaz.'],
      max: [100, 'İndirim oranı 100 değerini aşamaz.'],
      default: 0,
    },
    category: {
      type: String,
      required: [true, 'Kategori zorunludur.'],
      trim: true,
      index: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    details: {
      howToUse: { type: String, default: '' },
      benefits: { type: String, default: '' },
      ingredients: { type: String, default: '' },
      warnings: { type: String, default: '' },
    },
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

productSchema.virtual('finalPrice').get(function () {
  return calculateFinalPrice(this.price, this.discount);
});

productSchema.index({ name: 'text', suppliers: 'text', category: 'text', description: 'text' });
productSchema.index({ category: 1, discount: 1 });

module.exports = mongoose.model('Product', productSchema);

