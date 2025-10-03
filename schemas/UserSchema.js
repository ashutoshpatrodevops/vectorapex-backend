const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const passprt = require('passport')
const passportLocalMongoose  = require("passport-local-mongoose");

const UserSchema = new mongoose.Schema({ 
     username: {

     type: String, 
    required: true 
    },
    email: {
        type: String,
        required: true,
    },
});


UserSchema.plugin(passportLocalMongoose, { usernameField: 'username' });



const UserModel = mongoose.model('User', UserSchema);

module.exports = UserModel;

