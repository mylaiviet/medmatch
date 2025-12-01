import { Router } from "express";
import passport from "../auth/passport";
import { storage } from "../storage";
import { hashPassword, passwordSchema, usernameSchema, emailSchema } from "../auth/utils";
import { z } from "zod";
import { USER_ROLES } from "@shared/constants";

const router = Router();

// Signup validation schema
const signupSchema = z.object({
  username: usernameSchema,
  email: emailSchema,
  password: passwordSchema,
  role: z.enum([USER_ROLES.PHYSICIAN, USER_ROLES.NP]),
});

// Signup endpoint
router.post("/signup", async (req, res) => {
  try {
    const validatedData = signupSchema.parse(req.body);

    // Check if username already exists
    const existingUser = await storage.getUserByUsername(validatedData.username);
    if (existingUser) {
      return res.status(400).json({ error: "Username already exists" });
    }

    // Check if email already exists
    const existingEmail = await storage.getUserByEmail(validatedData.email);
    if (existingEmail) {
      return res.status(400).json({ error: "Email already exists" });
    }

    // Hash password
    const hashedPassword = await hashPassword(validatedData.password);

    // Create user
    const user = await storage.createUser({
      username: validatedData.username,
      email: validatedData.email,
      password: hashedPassword,
      role: validatedData.role,
    });

    // Automatically log in the user
    req.login(user, (err) => {
      if (err) {
        return res.status(500).json({ error: "Failed to log in after signup" });
      }

      res.status(201).json({
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role,
        },
        message: "User created successfully",
      });
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: "Validation error", details: error.errors });
    }
    console.error("Signup error:", error);
    res.status(500).json({ error: "Failed to create user" });
  }
});

// Login endpoint
router.post("/login", (req, res, next) => {
  passport.authenticate("local", (err: any, user: any, info: any) => {
    if (err) {
      return res.status(500).json({ error: "Authentication error" });
    }

    if (!user) {
      return res.status(401).json({ error: info?.message || "Invalid credentials" });
    }

    req.login(user, async (loginErr) => {
      if (loginErr) {
        return res.status(500).json({ error: "Login failed" });
      }

      // Get profile if exists
      const profile = await storage.getProfileByUserId(user.id);

      res.json({
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role,
        },
        profile: profile ? {
          id: profile.id,
          fullName: profile.fullName,
          profileComplete: profile.profileComplete,
        } : null,
      });
    });
  })(req, res, next);
});

// Logout endpoint
router.post("/logout", (req, res) => {
  req.logout((err) => {
    if (err) {
      return res.status(500).json({ error: "Logout failed" });
    }
    res.json({ message: "Logged out successfully" });
  });
});

// Get current user endpoint
router.get("/me", async (req, res) => {
  if (!req.isAuthenticated() || !req.user) {
    return res.status(401).json({ error: "Not authenticated" });
  }

  try {
    const profile = await storage.getProfileByUserId(req.user.id);

    res.json({
      user: {
        id: req.user.id,
        username: req.user.username,
        email: req.user.email,
        role: req.user.role,
      },
      profile: profile || null,
    });
  } catch (error) {
    console.error("Error fetching current user:", error);
    res.status(500).json({ error: "Failed to fetch user data" });
  }
});

export default router;
