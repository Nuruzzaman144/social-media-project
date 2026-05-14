import mongoose from "mongoose";
import bcrypt from "bcrypt"
import jwt  from "jsonwebtoken";

const userSchema=new mongoose.Schema({
    username:{
        type:String,
        required:true,
        index:true,
        lowercase:true,
        trim:true,

    },
    email:{
        type:String,
        required:true,
        index:true,
        lowercase:true,
        trim:true,

    },
    fullName:{
        type:String,
        required:true,
       

    },
    password:{
        type:String,
        required:[true,"Password is required"],
       

    },
    avatar:{

        type:String,
        required:true
       
       

    },
    coverImage:{

        type:String,
        required:true
       
       

    },


},{timestamps:true})

userSchema.pre("save",async function(){
    if(!this.isModified("password")) return ;
    this.password=await bcrypt.hash(this.password,10)
})
userSchema.methods.isPasswordCorrect=async function(password){//never use  arrow function  for mongodb its a cretical bugs for this 
    return await bcrypt.compare(password,this.password)

}
userSchema.methods.generateAccessToken=function(){
   return jwt.sign(
        {
            _id:this._id,
         username:this.username,
            fullName:this.fullName,
            email:this.email,
           
        },
        process.env.ACCESS_TOKEN_SECRET,
        {
            expiresIn:process.env.ACCESS_TOKEN_EXPIRY
        }
    )
}
userSchema.methods.generateRefreshToken=function(){
    return jwt.sign(
        {
            _id:this._id,
         username:this.username,
            fullName:this.fullName,
            email:this.email,
           
        },
        process.env.REFRESH_TOKEN_SECRET,
        {
            expiresIn:process.env.REFRESH_TOKEN_EXPIRY
        }
    )
}

export const User=mongoose.model("User",userSchema)