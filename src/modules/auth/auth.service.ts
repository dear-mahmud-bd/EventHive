import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { AppError } from "../../utils/AppError";
import type { LoginPayload, SignupPayload } from "./auth.validation";
import { pool } from "../../db/index.";
import config from "../../config";

const signupUserIntoDB = async (payload: SignupPayload) => {
  const { name, email, password, role } = payload;

  const existing = await pool.query(`SELECT id FROM users WHERE email = $1`, [
    email,
  ]);
  if (existing.rows.length > 0) {
    throw new AppError(409, "Email already registered");
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const result = await pool.query(
    `
    INSERT INTO users (name, email, password, role)
    VALUES ($1, $2, $3, COALESCE($4, 'attendee'))
    RETURNING id, name, email, role, created_at, updated_at
    `,
    [name, email, hashedPassword, role ?? null],
  );

  return result.rows[0];
};

const loginUserIntoDB = async (payload: LoginPayload) => {
  const { email, password } = payload;

  const result = await pool.query(`SELECT * FROM users WHERE email = $1`, [
    email,
  ]);
  const user = result.rows[0];

  // email na thakle ba password vul hole, duita-i same message
  if (!user) {
    throw new AppError(401, "Invalid email or password");
  }
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new AppError(401, "Invalid email or password");
  }

  const token = jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    config.jwtSecret as string,
    {
      expiresIn: config.jwtExpiresIn as NonNullable<
        jwt.SignOptions["expiresIn"]
      >,
    },
  );

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};

export const authService = {
  signupUserIntoDB,
  loginUserIntoDB,
};
