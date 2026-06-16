let users=require('../models/usermodel')
let bcrypt=require('bcrypt')
let jwt=require('jsonwebtoken')
exports.register=async (req,res)=>{
    try {
        const {username,password,email,role}=req.body
        if(!username || !password || !email || !role)
            return res.status(400).json({"msg":"missing fields"})
        // check the user already exist or not 
        let checkuser=await users.findOne({username})
        if(checkuser) return res.json({"msg":"user already exists"})
        // hash the passwords
        let hashpassword=await bcrypt.hash(password,10)
        await users.create({username,password:hashpassword,email,role})
        // generate a json web token
        // payload, secretkey, expirydate   .sign()
        let payload={username:username,emailadress:email,role:role}
        let token = await jwt.sign(payload,process.env.SECRETKEY,{expiresIn:'1hr'})

        res.json({"msg":"registartion successful",token})
        await mail(email,username)
    } catch (error) {
        res.json(error.message)
    }
}
exports.login=async (req,res,next)=>{
    try {
        const {username,password}=req.body
        if(!username || !password) return res.json({"msg":"missing fields"})
        let checkuser=await users.findOne({username})
        if(!checkuser) return res.status(201).json({"msg":"user not found"})
        let ishashverified=await bcrypt.compare(password,checkuser.password)
        if(!ishashverified) return res.status(403).json({"msg":"username or password is wrong"})
        // verify the token first
        let token=req.headers.authorization.split('')[1]
        let isvalid=await jwt.verify(token,secretkey)
        if(!isvalid) return res.json({"msg":"invalid token"})
        res.json({msg:"login Successfull"})
        
    } catch (error) {
        next(error)
    }
}