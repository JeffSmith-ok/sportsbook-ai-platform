const express = require("express")
const { exec } = require("child_process")

const app = express()

app.get("/odds",(req,res)=>{

exec("python ../ai-model/predictor.py",(err,stdout)=>{

res.send(stdout)

})

})

app.listen(3000,()=>{
console.log("API running on 3000")
})