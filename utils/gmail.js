const nodemailer=require('nodemailer')
// s1-create a transport        app-password-bkdx qgkc rwtm nmyy
let mail=async(email,username)=>{

let transporter=await nodemailer.createTransport({
    service:'gmail',
    auth:{
        user:'process.env.GMAILUSER',
        pass:'process.env.GMAILPASS'
    }
})

let message={
    from: 'saivenkateshramisetti@gmail.com', // sender address
    to: email, // list of recipients
    subject: "Account creation", // subject line
    text: `Hi, ${username} your account is successfully created`, // plain text body
    html: "<b>registration</b>", // HTML body
}
// s3 send a mail
await transporter.sendMail(message)
console.log("email sent")
}
module.exports=mail