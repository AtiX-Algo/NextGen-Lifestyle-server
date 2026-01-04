const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
  // 1. Get the token from the header
  const authHeader = req.headers.authorization;
  
  if (authHeader) {
    // Bearer <token>
    const token = authHeader.split(' ')[1];

    // 2. Verify the token
    jwt.verify(token, process.env.JWT_SECRET || 'your_secret_key_here', (err, user) => {
      if (err) {
        return res.status(403).json({ message: 'Token is not valid' });
      }
      // 3. Attach user info to request and proceed
      req.user = user;
      next();
    });
  } else {
    res.status(401).json({ message: 'You are not authenticated!' });
  }
};

module.exports = verifyToken;