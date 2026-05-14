const jwt = require('jsonwebtoken');
const secretKey = "Project12546";

const generateToken = (user) => {
    try {
        const token = jwt.sign(user, secretKey, { expiresIn: "1h" });
        return token;
    }
    catch (err) {
        console.log(err);
        return null;
    }
}

const verifyToken = async (req, res, next) => {
    try {
        const token = req.cookies.token;
        if (!token) {
            return res.status(401).json({ message: "Unauthorized" });
        }
        const decoded = jwt.verify(token, secretKey);
        req.user = decoded;
        next();
    }
    catch (err) {
        console.log(err);
        return res.status(401).json({ message: "Unauthorized" });
    }
}

module.exports = { generateToken, verifyToken };