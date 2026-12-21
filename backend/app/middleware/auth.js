
const jwt = require("jsonwebtoken");
const { UserModel } = require("../models/User");

const verifyToken = async (req, res, next) => {
    try {
        let token = req.headers.authorization?.startsWith("Bearer ")
            ? req.headers.authorization.split(" ")[1]
            : null;
        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Authentication required"
            });
        }
        let decoded = jwt.verify(token, process.env.JWT_SECRET);
        let user = await UserModel.findById(decoded.id).select("-password");
        if (!user || user.status !== "active") {
            return res.status(401).json({
                success: false,
                message: "Invalid session"
            });
        }

        req.user = {
            id: user._id.toString(),
            role: user.role
        };

        next();
    } catch (error) {
        res.status(401).json({
            success: false,
            message: "Invalid or expired token"
        });
    }
};

module.exports = { verifyToken };
