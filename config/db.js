const mongoose=require('mongoose')
let connection=async ()=>{
    try {
        await mongoose.connect('mongodb+srv://saivenkatesh:saivenkatesh@cluster0.0f8lzxj.mongodb.net/')
        console.log('db connected')
    } catch (error){
        console.log(error.msg)
    }
}
module.exports=connection