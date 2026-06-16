// const express=require('express')
// const cors=require('cors')
// const bcrypt=require('bcrypt')
// const jwt=require('jsonwebtoken')
// // let 
// const {rateLimit}=require('express-rate-limit')
// let connection=require('./config/db')
// let products=require('./models/productmodel')
// let users=require('./models/usermodel')
// let mail=require('./utils/gmail')
// let secretkey='saivenkateshsecretkey'
// const app=express();
// const port=3000

// const limiter = rateLimit({
// 	windowMs: 15 * 60 * 1000, // 15 minutes
// 	limit: 3, // Limit each IP to 100 requests per `window` (here, per 15 minutes).
// 	standardHeaders: 'draft-8', // draft-6: `RateLimit-*` headers; draft-7 & draft-8: combined `RateLimit` header
// 	legacyHeaders: false, // Disable the `X-RateLimit-*` headers.
// 	ipv6Subnet: 56, // Set to 60 or 64 to be less aggressive, or 52 or 48 to be more aggressive
// 	// store: ... , // Redis, Memcached, etc. See below.
// })

// // middlewares
// app.use(cors())
// app.use(limiter)
// app.use(express.json())
// //1
// app.get('/products',async (req,res)=>{
//     try {
//         let allproducts=await products.find()
//         res.status(200).json(allproducts)
//     } catch (error) {
//         res.json({msg:error.message})
//     }
// })
// //2
// app.post('/products',async (req,res)=>{
//     try {
//         await products.create(req.body)
//         res.status(201).json({msg:"product saved"})
//     } catch (error) {
//         res.json({msg:error.message})
//     }
// })

// app.post('/bulkproducts',async (req,res)=>{
//     try {
//         await products.insertMany(req.body)
//         res.status(201).json({msg:"product saved"})
//     } catch (error) {
//         res.json({msg:error.message})
//     }
// })
// //3
// app.put('/products/:id',async (req,res)=>{
//     try {
//         let productid=req.params.id
//         await products.findByIdAndUpdate(productid,req.body)
//         res.status(201).json({msg:"products updated"})
//     } catch (error) {
//         res.json({msg:error.message})
//     }
// })
// //4
// app.delete('/products/:id',(req,res)=>{
//     try {
//         let productid=req.params.id
//         products.findByIdAndDelete(productid)
//         res.status(201).json({msg:"products deleted"})
//     } catch (error) {
//         res.json({msg:error.message})
//     }
// })
// app.listen(port,()=>{
//     console.log(`server is running on ${port}`)
//     connection();
// })

// // registration
// app.post('/register',async (req,res)=>{
//     try {
//         const {username,password,email,role}=req.body
//         if(!username || !password || !email || !role)
//             return res.status(400).json({"msg":"missing fields"})
//         // check the user already exist or not 
//         let checkuser=await users.findOne({username})
//         if(checkuser) return res.json({"msg":"user already exists"})
//         // hash the passwords
//         let hashpassword=await bcrypt.hash(password,10)
//         await users.create({username,password:hashpassword,email,role})
//         // generate a json web token
//         // payload, secretkey, expirydate   .sign()
//         let payload={username:username,emailadress:email,role:role}
//         let token = await jwt.sign(payload,secretkey,{expiresIn:'1hr'})

//         res.json({"msg":"registartion successful",token})
//         await mail(email,username)
//     } catch (error) {
//         res.json(error.message)
//     }
// })

// // login workflow
// app.post('/login',async (req,res,next)=>{
//     try {
//         const {username,password}=req.body
//         if(!username || !password) return res.json({"msg":"missing fields"})
//         let checkuser=await users.findOne({username})
//         if(!checkuser) return res.status(201).json({"msg":"user not found"})
//         let ishashverified=await bcrypt.compare(password,checkuser.password)
//         if(!ishashverified) return res.status(403).json({"msg":"username or password is wrong"})
//         // verify the token first
//         let token=req.headers.authorization.split('')[1]
//         let isvalid=await jwt.verify(token,secretkey)
//         if(!isvalid) return res.json({"msg":"invalid token"})
//         res.json({msg:"login Successfull"})
        
//     } catch (error) {
//         next(error)
//     }
// })
// saivenkateshsecretkey


let products=require('./models/productmodel');
const express=require('express')
const app=express();
const port=3000;
const cors=require('cors')
let connection=require('./config/db')
let users=require('./models/usermodel')
const bcrypt=require('bcrypt')
let mail=require('./utils/gmail')
const jwt=require('jsonwebtoken')

let secretkey='saivenkateshsecretkey'

let limiter=require('./middlewares/createlimit')




//middleware
app.use(cors())
app.use(express.json())
app.use(limiter)

app.get('/products',async (req,res)=>{
    try{
       let allproducts=await products.find()
       res.status(200).json(allproducts)
    }catch(err){
        res.json({
            msg:err.message
            
        })
    }
})
app.post('/products',async (req,res)=>{///post--to add
    try{
       await products.create(req.body)
       res.status(201).json({msg:"product saved"})
    }catch(err){
        res.json({
            msg:err.message
            
        })
    }
})
app.post('/bulkproducts',async (req,res)=>{///post--to add
    try{
       await products.insertMany(req.body)
       res.status(201).json({msg:"product saved"})
    }catch(err){
        res.json({
            msg:err.message
            
        })
    }
})

app.put('/products/:id', async (req, res) => {
  try {
    let prodid = Number(req.params.id);

    await products.findOneAndUpdate(
      { id: prodid },
      req.body,
      { new: true }
    );

    res.status(200).json({
      msg: "products are updated"
    });

  } catch (err) {
    res.json({
      msg: err.message
    });
  }
});

app.delete('/products/:id',async (req,res)=>{
    try{
       let prodid=Number(req.params.id);
       await products.findOneAndDelete({ id: prodid });
       res.status(201).json({msg:"products are deleted"})
    }catch(err){
        res.json({
            msg:err.message
            
        })
    }
})

app.post('/register', async (req, res) => {
  try {

    const { username, password, email, role } = req.body;

    if (!username || !password || !email || !role) {
      return res.json({ msg: "missing fields" });
    }

    let checkuser = await users.findOne({ username });

    if (checkuser) {
      return res.json({
        msg: "username already exists"
      });
    }

    let hashpassword = await bcrypt.hash(password, 10);

    await users.create({
      username,
      password: hashpassword,
      email,
      role
    });

    let payload = {
      username,
      emailaddress: email,
      role
    };

    let token = jwt.sign(payload, secretkey, {
      expiresIn: '1h'
    });

    await mail({ email, username });

    return res.json({
      msg: "Registration is successful",
      token
    });

  } catch (error) {
    return res.json({
      msg: error.message
    });
  }
});




app.post('/login', async (req, res, next) => {
    try {
        const { username, email, password, role } = req.body;

        if (!username || !password) {
            return res.status(400).json({ msg: "missing fields" })
        }

        let check_user = await users.findOne({ username });
        if (!check_user) {
            return res.status(401).json({ msg: "User not found!" })
        }

        let verify_password = await bcrypt.compare(password, check_user.password)
        if (!verify_password) {
            return res.status(403).json({ msg: "Invalid credentials" })
        }

        // verify the token
        // let token = req.header.authorization.split(' ')[1];

        let authHeader = req.headers && req.headers.authorization;
        if (!authHeader) {
            return res.status(401).json({ msg: "Authorization header missing" });
        }
        let token = authHeader.split(' ')[1];
        if (!token) {
            return res.status(401).json({ msg: "Token missing from Authorization header" });
        }

        let verify_token = await jwt.verify(token, secretkey);

        if (!verify_token) {
            return res.status(401).json({ msg: "token is invalid" })
        }

        res.status(200).json({ msg: "user logged in successfully" });
    }
    catch (error) {
        // console.log(error.message);
        // res.json({ msg: error.message });
        next(error)
    }
})

connection();
app.listen(port,()=>{
    console.log(`server is running on ${port}`);
})

// const express = require('express');
// const app = express();
// const cors = require('cors');
// const bcrypt = require('bcrypt');
// const port = 3000;

// let connection = require('./config/db');
// let products = require('./models/product_model');
// let users = require('./models/user_model');

// // middlewares
// app.use(cors());
// app.use(express.json());

// app.get('/products', async (req, res) => {
//     try {
//         let all_products = await products.find();
//         res.status(200).json(all_products);
//     }
//     catch (error) {
//         console.log(error.message);
//         res.json({ msg: error.message });
//     }
// });

// app.post('/products', async (req, res) => {
//     try {
//         await products.create(req.body);
//         res.status(201).json({ msg: "Product is Posted Successfully" });
//     }
//     catch (error) {
//         console.log(error.message);
//         res.json({ msg: error.message });
//     }
// });
// app.post('/bulk_products', async (req, res) => {
//     try {
//         await products.insertMany(req.body);
//         res.status(201).json({ msg: "Products are Posted Successfully" });
//     }
//     catch (error) {
//         console.log(error.message);
//         res.json({ msg: error.message });
//     }
// });

// app.put('/products/:id', async (req, res) => {
//     try {
//         await products.findByIdAndUpdate(req.params.id, req.body);
//         res.status(203).json({ msg: "Products Updated Syccessfully" });
//     }
//     catch (error) {
//         console.log(error.message);
//         res.json({ msg: error.message });
//     }
// });

// app.delete('/products/:id', async (req, res) => {
//     try {
//         await products.findByIdAndDelete(req.params.id, req.body);
//         res.status(204).json({ msg: "Products Deleted Successfully" })
//     }
//     catch (error) {
//         console.log(error.message);
//         res.json({ msg: error.message });
//     }
// });


// app.post('/register', async (req, res) => {
//     try {
//         const { username, password, email, role } = req.body;
//         if (!username || !password || !email || !role) {
//             return res.status(400).json({ msg: "All fields are required" });
//         }
//         // check if user already exists.
//         let check_user = await users.findOne({ username })
//         if (check_user) {
//             return res.status(400).json({ msg: "User already exists" });
//         }
//         // hashing the password.
//         let hash_password = await bcrypt.hash(password, 10); // bcrypt.hash(data_to_hash, no.of_salt_rounds)
//         await users.create({ username, password: hash_password, email, role });
//         res.status(201).json({ msg: "user is registered successfully" });
//     }
//     catch (error) {
//         console.log(error.message);
//         res.json({ msg: error.message });
//     }
// })








// app.listen(port, () => {
//     console.log(`Server is running on port ${port}`);
//     connection();
// });