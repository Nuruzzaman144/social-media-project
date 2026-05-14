import { User } from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";


const generateAccessAndRefreshToken=async(userId)=>{
    const user=await User.findById(userId)
    if(!user){
        throw new ApiError(400,"invalid user token")
    }
    const accessToken=user.generateAccessToken()
    const refreshToken=user.generateRefreshToken();
    user.refreshToken=refreshToken;
   await user.save({ validateBeforeSave: false })
    return {accessToken,refreshToken}
}

const registerUser=asyncHandler(async(req,res)=>{
   
    const {username,email,password,fullName}=req.body;
     console.log("BODY", req.body)
    console.log("FILES", req.files)
    if(
        [username, email, password, fullName].some((fields) => !fields || fields.trim() === "")

    ){
        throw new ApiError(400,"All fiels is required")
    }
    const existingUser=await User.findOne(
        {
            $or:[{username},{email}]
        }
    )
    if(existingUser){
        throw new ApiError(409,"User already exist")
    }
    const avatarPath = req.files?.avatar?.[0]?.path;
const coverImagePath = req.files?.coverImage?.[0]?.path;

    if(!avatarPath){
        throw new ApiError(400,"Avatar is required")
    }
    let coverImageLocalPath;
    if (req.files && Array.isArray(req.files.coverImage) && req.files.coverImage.length > 0) {
        coverImageLocalPath = req.files.coverImage[0].path
    }

    const avatar=await uploadOnCloudinary(avatarPath);
    const coverImage=await uploadOnCloudinary(coverImageLocalPath);
    if(!avatar?.url){
        throw new ApiError(404,"Avatar uploaded failed")
    }
    const user=await User.create({
        email,
        username:username.toLowerCase(),
        password,
        fullName,
        avatar:avatar.url,
        coverImage:coverImage?.url || " "
    })

    const created=await User.findById(user._id).select("-password -refreshToken")
    return res.status(201)
    .json(
        new ApiResponse(201,created,"User Register successfully")
    )
})

const loginUser=asyncHandler(async(req,res)=>{
    const {username,email,password}=req.body;

if(!(username || email) ||!password){
    throw new ApiError(400,"ALl fields are required")

}

const user=await User.findOne(
    {
        $or:[{username},{email}]
    }
)
if (!user) {
    throw new ApiError(404, "User does not exist")
}
const isPassValid=await user.isPasswordCorrect(password)
if(!isPassValid){
    throw new ApiError(401,"Invalid credientail")
}

const {accessToken,refreshToken}=await generateAccessAndRefreshToken(user._id)
const options={
    httpOnly:true,
    secure:true
}
const loggedUser=await User.findById(user._id).select("-password -refreshToken")

return res.status(200)
.cookie("accessToken",accessToken,options)
.cookie("refreshToken",refreshToken,options)
.json(
    new ApiResponse(200,{user:loggedUser,refreshToken,accessToken},
        "User login successfull"

    )
)
})
const logoutUser=asyncHandler(async(req,res)=>{
    await User.findByIdAndUpdate(
        req.user.id,
        {
            $set:{
                // refreshToken:undefined,
                 $unset: { refreshToken: 1 }  // ✅ DB থেকে সরিয়ে দেয়
            }
        },
        {
            new:true
        }
    )
    const options={
        httpOnly:true,
        secure:true
    }
   
    return res.status(200)
     .clearCookie("accessToken", options)   
    .clearCookie("refreshToken", options)  
    .json(
        new ApiResponse( 200,{},"User logged out successfully")
    )
})

const changeCurrentPassword=asyncHandler(async(req,res)=>{
    const {oldPassword,newPassword}=req.body;

    if(!oldPassword || !newPassword){
        throw new ApiError(400,"FIelds are required")
    }
    const user=await User.findById(req.user?._id)
    if(!user){
        throw new ApiError(401,"Invalid User")
    }
    const isValidPassword=await user.isPasswordCorrect(oldPassword)
    if(!isValidPassword){
        throw new ApiError(404,"Invalid password")
    }
    user.password=newPassword;
   await user.save({validateBeforeSave:true})
    return res.status(200)
    .json(
        new ApiResponse(200,{},"password has been change ")
    )
})
const getCurrentUser =asyncHandler(async(req,res)=>{
    return res.status(200)
    .json(
        new ApiResponse(200,req.user, "User fetched successfull")
    )

})
export {
    registerUser,
    loginUser,
    logoutUser,
    changeCurrentPassword,
    getCurrentUser 
    

}