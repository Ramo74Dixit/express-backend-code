const mongoose= require("mongoose");

const userSchema= new mongoose.Schema({
    name:{
        type:String,
        required:true,
        minlength:3,
        maxlength:50
    },
    email:{
        type:String,
        required:true,
        unique:true,
        lowercase:true
    },
    password:{
        type:String,
        required:true,
        minlength:8,
    },
    age:{
        type:Number,
        required:true,
        min:18
    },
    role:{
        type:String,
        enum:["student","teacher","admin"],
        default:"student"
    },
    address:{
        city:{
            type:String,
            required:true
        },
        pincode:Number
    },
    otp:{
        type:String
    },
    otpExpires:{
        type:Date
    },
    profilePic:{
        type:String
    }
},{timestamps:true});

const User= mongoose.model("User",userSchema);

module.exports=User;