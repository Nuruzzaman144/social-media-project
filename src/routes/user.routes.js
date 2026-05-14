import { Router } from "express";


import { changeCurrentPassword, getCurrentUser, loginUser, logoutUser, registerUser } from "../controller/user.controller.js";

import { upload } from "../middleware/multer.middleware.js";
import { verifyJWT } from "../middleware/auth.middleware.js";


const router=Router();


router.route("/register").post(
    upload.fields([
        {
           name:"avatar", maxCount: 1
        },
        {
            name:"coverImage", maxCount: 1
        }
    ]),
    registerUser
)
router.route("/login").post(loginUser)
router.route('/logout').post(verifyJWT,logoutUser)
router.route("/change-password").post(verifyJWT,changeCurrentPassword)
router.route("/profile").get(verifyJWT,getCurrentUser)
   



export default router