import jwt from 'jsonwebtoken';

/**
 * Generate signed JWT Token
 * @param {string} id - User ObjectId string
 * @param {string} role - User role
 * @returns {string} Signed JWT token
 */
export const generateToken = (id, role) => {
  return jwt.sign(
    { id, role },
    process.env.JWT_SECRET || 'medisync_secure_jwt_secret_dev_key_college_major_project_2026',
    {
      expiresIn: process.env.JWT_EXPIRE || '30d',
    }
  );
};

export default generateToken;
