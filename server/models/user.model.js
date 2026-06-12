const mongoose = require('mongoose');
const passportLocalMongooseModule = require('passport-local-mongoose');
const passportLocalMongoose =
  passportLocalMongooseModule.default || passportLocalMongooseModule;

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      default: ''
    },
    admin: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

userSchema.plugin(passportLocalMongoose);

module.exports = mongoose.model('User', userSchema);
