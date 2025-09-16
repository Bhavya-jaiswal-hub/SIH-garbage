// middleware/admin.js
module.exports = function (req, res, next) {
  // Ensure user is authenticated first
  if (!req.user) {
    return res.status(401).json({ msg: 'Not authorized, no user found in request' });
  }

  // Check if the logged-in user has the admin role
  if (req.user.role !== 'admin') {
    return res.status(403).json({ msg: 'Forbidden: Admin access only' });
  }

  // User is admin, proceed
  next();
};
