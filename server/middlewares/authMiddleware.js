const jwt = require("jsonwebtoken");

// Middleware to verify JWT token and authenticate user
const verifyToken = (req, res, next) => {
  try {
    // Extract token from Authorization header
    const authHeader = req.headers.authorization;
    
    if (!authHeader) {
      return res.status(401).json({ 
        success: false, 
        message: "Access denied. No token provided." 
      });
    }

    const token = authHeader.split(" ")[1];
    
    if (!token) {
      return res.status(401).json({ 
        success: false, 
        message: "Invalid token format." 
      });
    }

    // Verify the token
    const decodedToken = jwt.verify(token, process.env.secret_key_jwt);
    
    // Attach user ID to request
    req.body.userId = decodedToken.userId;
    req.userId = decodedToken.userId;
    
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ 
        success: false, 
        message: "Session expired. Please login again." 
      });
    }
    
    res.status(401).json({ 
      success: false, 
      message: "Authentication failed. Invalid token." 
    });
  }
};

module.exports = verifyToken;
