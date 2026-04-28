import express from "express";
import path, { dirname } from "path";
import fs from "fs";
import { fileURLToPath } from "url";

//making a file path
const filename= fileURLToPath(import.meta.url);
const __dirname= path.dirname(filename)

const app = express();

app.use(express.urlencoded({extended:true}));
const PORT = 5500;

app.get("/", (req, res)=>{
    //load the html given
    res.sendFile(path.join(__dirname, "protectaccess.html"))
})

app.post("/protectaccess", (req, res)=>{
    try {
        const { name, pw, IDnumber }= req.body;
        //check if inputs are empty
        if(!name || !pw || !IDnumber){
            return res.send(`<body>
                <p>Incomplete Credentials</p>
            </body>`)
        }
        //making regex for every user input
        const RegExName= /^[A-Za-z]+$/
        const RegExUserID= /^(?:\d{3}-\d{3}-\d{3}-\d{3}|\d{12})$/;
        const RegExPassword= /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{10,10}$/;

        const dataFile= fs.readFileSync("storedData.txt", "utf-8")
        const singledata = dataFile.split("\n").join("<br>")

        //masking the password
        let maskPass="";
        for (let i = 0; i < pw.length; i++) {
            maskPass += "*"
        }
        //check if it passess the regex test
        if(!RegExName.test(name) || !RegExUserID.test(IDnumber) || !RegExPassword.test(pw)){
            return res.send(`
                <h1 style="color:red">Access Denied!</h1>
                <p>${name}, ${maskPass}, ${IDnumber}</p>
                <p>invalid credentials, ID is 12 numbers and password is max:10 characters</p>
                <a href="/">Return to Home</a>
            `);
            console.log(`${RegExName.test(name)}, ${RegExUserID.test(IDnumber)}, ${RegExPassword.test(pw)}`)
        }
        //appending to the text file
        fs.appendFileSync("storedData.txt", `Success: ${name}, ${pw}, ${IDnumber}\n`, "utf-8")
        //respond with a html with details
        return res.send(`
                <h1 style="color: green">Successful</h1>
                <p>${name}, ${maskPass}, ${IDnumber}</p>
                <a href="/">Return to Home</a>
        `);
        } 
        catch (error) {
        return res.status(500).json({
            error: error.message
        });    
    }
})

//listen to the port
app.listen(PORT, ()=>{
    console.log(`server listening to http://localhost:${PORT}`)
})