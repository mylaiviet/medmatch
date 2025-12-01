import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { storage } from "../storage";
import { comparePassword } from "./utils";
import type { User } from "@shared/schema";

// Configure the local strategy for use by Passport
passport.use(
  new LocalStrategy(async (username, password, done) => {
    try {
      const user = await storage.getUserByUsername(username);

      if (!user) {
        return done(null, false, { message: "Incorrect username or password" });
      }

      const isValid = await comparePassword(password, user.password);

      if (!isValid) {
        return done(null, false, { message: "Incorrect username or password" });
      }

      // Update last login
      await storage.updateLastLogin(user.id);

      return done(null, user);
    } catch (error) {
      return done(error);
    }
  })
);

// Serialize user for the session
passport.serializeUser((user: Express.User, done) => {
  done(null, (user as User).id);
});

// Deserialize user from the session
passport.deserializeUser(async (id: string, done) => {
  try {
    const user = await storage.getUser(id);
    done(null, user || null);
  } catch (error) {
    done(error);
  }
});

export default passport;
