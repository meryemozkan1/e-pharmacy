const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const SALT_ROUNDS = 10;

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'İsim alanı zorunludur.'],
      trim: true,
      minlength: [2, 'İsim en az 2 karakter olmalıdır.'],
      maxlength: [100, 'İsim en fazla 100 karakter olmalıdır.'],
    },
    email: {
      type: String,
      required: [true, 'E-posta alanı zorunludur.'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Geçerli bir e-posta adresi giriniz.'],
    },
    phone: {
      type: String,
      required: [true, 'Telefon alanı zorunludur.'],
      trim: true,
      match: [/^\+?[\d\s\-()]{7,20}$/, 'Geçerli bir telefon numarası giriniz.'],
    },
    password: {
      type: String,
      required: [true, 'Şifre alanı zorunludur.'],
      minlength: [6, 'Şifre en az 6 karakter olmalıdır.'],
      select: false,
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
    tokens: {
      type: [String],
      default: [],
      select: false,
    },
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: {
      transform: (doc, ret) => {
        delete ret.password;
        delete ret.tokens;
        return ret;
      },
    },
  }
);

userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, SALT_ROUNDS);
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);

