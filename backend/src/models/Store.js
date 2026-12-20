const mongoose = require('mongoose');

const storeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Eczane adı zorunludur.'],
      trim: true,
    },
    address: {
      type: String,
      required: [true, 'Adres alanı zorunludur.'],
      trim: true,
    },
    city: {
      type: String,
      required: [true, 'Şehir alanı zorunludur.'],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Telefon alanı zorunludur.'],
      trim: true,
    },
    rating: {
      type: Number,
      min: 0,
      max: 5,
      default: 0,
    },
    workingHours: {
      type: String,
      default: '09:00 - 21:00',
      trim: true,
    },
    isOpen: {
      type: Boolean,
      default: true,
    },
    location: {
      type: {
        type: String,
        enum: ['Point'],
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        validate: {
          validator: (coords) => !coords || coords.length === 2,
          message: 'Koordinatlar [longitude, latitude] formatında olmalıdır.',
        },
      },
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

storeSchema.index({ location: '2dsphere' }, { sparse: true });
storeSchema.index({ city: 1, rating: -1 });

module.exports = mongoose.model('Store', storeSchema);

