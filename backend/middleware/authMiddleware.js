const jwt = require("jsonwebtoken");

const protect = (req, res, next) => {
    try {
        let token;

        
               

        if (
            req.headers.authorization &&
            req.headers.authorization.startsWith("Bearer ")
        ) {
            token = req.headers.authorization.split(" ")[1];
        }
       
        if (!token) {
            return res.status(401).json({
                message: "Not authorized, no token"
            });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        console.log("Decoded Token:", decoded);

        req.user = decoded.id;

        console.log("User ID assigned:", req.user);

        next();

    } catch (error) {
        console.log("JWT Error:", error.message);

        return res.status(401).json({
            message: "Not authorized, invalid token"
        });
    }
};

module.exports = protect;