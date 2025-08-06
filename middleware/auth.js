const jwt = require("jsonwebtoken");

function auth(req, res, next){
  const token = req.headers.authorization?.split(' ')?.[1];
  if(!token) res.status(401).json({message: "token not exists"});

  try {
    const data = jwt.verify(token, "hello");
    next();
  } catch (e) { 
    res.status(401).json(e);
  }
}

module.exports = auth;