const express = require('express')
const mongoose= require('mongoose')
const nodemailer= require('nodemailer')
const jwt= require("jsonwebtoken")
const bcrypt= require("bcrypt")
const User= require("./models/Users.js")
const {uploadImage} = require("./multerconfig");
const app = express()
const port = 8000


mongoose.connect("mongodb+srv://ramodixit577_db_user:hUwTh6IsU3fUVmDX@cluster0.xiwvlmq.mongodb.net/?appName=Cluster0").then(()=> console.log("Database connected successfully")).catch(err=>console.log(err));
// application level middleware
app.use((req,res,next)=>{
  console.log("tum ek application level middleware ho hr bar chaloge");
  next();
})

// built in middleware -> for reading json data 
app.use(express.json());

const transporter = nodemailer.createTransport({
    service:"gmail",
    auth:{
        user:"ramodixit577@gmail.com",
        pass:"qcdd nzew jime ddzx"
    }
})
// api for signup 
app.post("/signup",async(req,res)=>{
    try{
        const {name,email,password,age,role,address}= req.body;
        const existingUser= await User.findOne({email});

        if(existingUser){
            return res.status(400).json({message:"User Already Exists"})
        }
        const generatedOtp= Math.floor(1000000+Math.random()*900000).toString();
        console.log(generatedOtp);
        const hashedPassword=await bcrypt.hash(password,10);
        const user= new User({
            name,
            email,
            password:hashedPassword,
            age,
            role,
            address,
            otp:generatedOtp
        });
        await user.save();
        await transporter.sendMail({
            from:"ramodixit577@gmail.com",
            to:email,
            subject:"🎉 Welcome to Geeta University Portal 🎉",
                       html:`
              <!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Welcome</title>
</head>
<body style="margin:0; padding:0; font-family: Arial, sans-serif; background-color:#f4f6f8;">
  
  <table align="center" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px; margin:auto; background:#ffffff; border-radius:8px; overflow:hidden;">
    
    <!-- Header -->
    <tr>
      <td style="background-color:#2c3e50; padding:20px; text-align:center; color:#ffffff;">
        <h1 style="margin:0; font-size:24px;">Welcome to Our Platform</h1>
      </td>
    </tr>

    <!-- Body -->
    <tr>
      <td style="padding:30px; color:#333333;">
        <h2 style="margin-top:0;">Registration Successful</h2>
        
        <p>Dear User,</p>
        
        <p>
          We are pleased to inform you that your account has been successfully created. 
          Welcome to our platform! We are excited to have you on board.
        </p>

        <p>
          You can now explore our services and features designed to provide you with the best possible experience.
        </p>

        <p>
          Otp for this particular account will be 
        </p>

        <p style="margin-top:30px;">
          Best regards,<br>
          <strong>Your Company Team</strong>
        </p>
      </td>
    </tr>

    <!-- Footer -->
    <tr>
      <td style="background:#f4f6f8; padding:15px; text-align:center; font-size:12px; color:#777;">
        © 2026 Your Company. All rights reserved.
      </td>
    </tr>

  </table>

</body>
</html>
            `
        })
        return res.status(200).json({message:"Signup Successfull and mail"})
    }catch(err){
        return res.status(500).json({message:"AN error occured",err});
    }
})

// api for login 

app.post("/login",async(req,res)=>{
    try{
       const {email,password} = req.body;
       const user= await User.findOne({email});
       if(!user){
        return res.status(400).json({message:"User Not found "})
       }
       const result = await bcrypt.compare(password,user.password);

       const token= await jwt.sign(
        {id:user._id,
          role:user.role
        }, // Payload
        "ram@768", // secret key
        {expiresIn:"1h"}
       );

       console.log(token);

       console.log(result);
       if(!result){
        return res.status(400).json({message:"Passsword galt h aapka"})
       }
       return res.status(200).json({message:"User Loggedin Successfully",token})
    }catch(err){
        return res.status(500).json({message:"An error occureed",err})
    }
})

// write an api code to find a specific user all details

// route level middleware 

const check =(req,res,next)=>{
  console.log("m route level middleware hu ")
  next();
}
// middlleware for verify token 

const auth= (req,res,next)=>{
  const token= req.headers.authorization?.split(" ")[1];
  if(!token){
    return res.status(401).json({message:"Token de de bhai"});
  }
 try{
   const decoded= jwt.verify(token,"ram@768");
   req.user=decoded;
   next();
 }catch(err){
  return res.status(400).json("Invalid Token");
 }
  // next();
}
// Middleware to check the role of user

const checkRole=(...roles)=>{
  return (req,res,next)=>{
    const userRole= req.user.role;

    if(!roles.includes(userRole)){
      return res.status(403).json({message:"Access Denied"});
    } 
    next();
  }
}
app.get("/get-profile/:id",auth,checkRole("student"),async(req,res)=>{
  try {
    console.log("bhai andar aaye ho aap");
    const userdetails= await User.findById(req.params.id);
    if(!userdetails){
      return res.status(400).json({message:"User Not Found"});
    }

   return res.status(200).json({message:"User Details Fetched Successfully",userdetails});
  } catch (error) {
    return res.status(500).json({message:"An error occured",error})
  }
})

// Api for Uploading Profile Picture

app.post("/upload-profile/:id", uploadImage.single("image"), async (req, res) => {
  try {
    // console.log(req.file);
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { profilePic: req.file.path },
      { new: true }
    );
    res.status(200).json({
      message: "Profile Photo uploaded",
      user
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: err.message });
  }
});





// app.method("/url",async (req,res)=>{
//   try{

//   }catch(err){
//     return res.status(500).json({message:"Internal Server Error"})
//   }
// })
app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})