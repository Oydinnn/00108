const express = require("express");
const User = require("./../models/user");
const app = express.Router();
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const auth = require('./../middleware/auth');
const roles = require('./../middleware/role');
const { totp } = require('otplib');
const nodemailer = require('nodemailer');
const SecretKey = 'hello';
// totp.options = {step: 60, digits: 10};

const emailTransporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: 'oydinnqalandarova@gmail.com',
    pass: "ywoj rhkr hosp chdf"
  }
})

app.get('/users', roles(['owner']), async (req, res) => {
  const data = await User.find();
  res.json(data);
})

app.get('/for-admins', roles(["admin", "owner", "user"]), (req, res)=>{
  console.log(req.user);
  
  res.json({message: 'success'});
})
app.post('/send-otp', async (req, res) => {
  const { email } = req.body;
  const otp = totp.generate(email + 'hi');

  try {
    await emailTransporter.sendMail({
      from: 'oydinnqalandarova@gmail.com',
      to: email,
      subject: "Verification",
      text: `your otp code ${otp}`,
    })
    res.json({ message: `Otp sended to ${email}` });

  } catch (e) {
    res.json(e);
  }

})

app.post('/verify-otp', async (req, res) => {
  const { otp, email } = req.body;
  const verify = totp.check(otp, email + 'hi');
  res.json({ verify });
})

app.post('/register', async (req, res) => {
  const { email, password, role } = req.body;
  const user = await User.findOne({ email });
  if (user) {
    return res.status(400).json({ message: "User already exists" });
  }

  const hash = bcrypt.hashSync(password, 10);
  const newUser = new User({ email, password: hash, role });
  await newUser.save();
  res.json(newUser);
})

app.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });

  if (!user) return res.status(404).json({ message: "user not exists" });

  const compare = bcrypt.compare(password, user.password);
  if (!compare) return res.status(401).json({ message: "Invalid credentials" });

  let token = jwt.sign({ id: user._id, role: user.role }, SecretKey)
  res.json({ token });
})
module.exports = app;