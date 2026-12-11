import jwt from "jsonwebtoken";

export const generateAuthToken = (user) => {
  //console.log("JWT_SECRET loaded:", !!process.env.JWT_SECRET);
  const secret = process.env.JWT_SECRET;
  //console.log("JWT_SECRET:", secret); // Debugging line to check the value of JWT_SECRET

  if (!secret) {
    throw new Error("JWT_SECRET is not configured.");
  }
  return jwt.sign(
    {
      userId: user._id,
      role: user.role,
    },
    secret,
    { expiresIn: "1d" },
  );
};
