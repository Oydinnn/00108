const jwt = require("jsonwebtoken");

function roles(rolelar){
  return function check(req, res, next){
  const token = req.headers.authorization?.split(' ')?.[1];
  if(!token) res.status(401).json({message: "token not exists"});

  try {
    const data = jwt.verify(token, "hello");
    if( rolelar.includes(data.role)){
      req.user = {data}
    next();
    }else{
      res.status(401).json({message: "not permitted"});
    }
  } catch (e) { 
    res.status(401).json(e);
  }
  
}
}

module.exports = roles;