import type { Express } from "express";
import { z } from "zod";
import { hashPassword, verifyPassword } from "../auth";
import { log } from "../vite";
import { storage } from "../storage";
import type { User, Organization } from "@shared/schema";

// Auth schemas
const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const registerSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(6),
  organizationName: z.string().min(1).optional(),
});

export function registerAuthRoutes(app: Express) {
  // Register new user
  app.post("/api/auth/register", async (req, res) => {
    try {
      log(`Registration attempt: ${JSON.stringify({ email: req.body?.email, name: req.body?.name })}`, "auth");
      
      const data = registerSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(data.email);
      if (existingUser) {
        log(`Registration failed: User already exists - ${data.email}`, "auth");
        return res.status(400).json({ error: "User with this email already exists" });
      }

      // Hash password
      log(`Hashing password for user: ${data.email}`, "auth");
      const passwordHash = await hashPassword(data.password);

      // Create user
      log(`Creating user: ${data.email}`, "auth");
      const user = await storage.createUser({
        name: data.name,
        email: data.email,
        passwordHash,
        role: "user",
        isActive: true,
      });
      log(`User created with ID: ${user.id}`, "auth");

      // Create default organization if provided
      let organization: Organization | undefined;
      if (data.organizationName) {
        log(`Creating organization: ${data.organizationName}`, "auth");
        organization = await storage.createOrganization({
          name: data.organizationName,
        });

        // Link user to organization as owner
        await storage.createUserOrganization({
          userId: user.id,
          organizationId: organization.id,
          role: "owner",
        });
        log(`User linked to organization: ${organization.id}`, "auth");
      }

      // Set session
      if (!req.session) {
        log("WARNING: Session not available", "auth");
      } else {
        req.session.userId = user.id;
        if (organization) {
          req.session.organizationId = organization.id;
        }
        log(`Session set for user: ${user.id}`, "auth");
      }

      log(`User registered successfully: ${user.email}`, "auth");

      const response = {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        },
        organization: organization ? {
          id: organization.id,
          name: organization.name,
        } : undefined,
      };

      res.status(201).json(response);
    } catch (error) {
      log(`Registration error: ${error instanceof Error ? error.message : String(error)}`, "error");
      if (error instanceof Error) {
        log(`Error stack: ${error.stack}`, "error");
      }
      
      if (error instanceof z.ZodError) {
        log(`Validation error in register: ${JSON.stringify(error.errors)}`, "error");
        return res.status(400).json({ error: "Invalid registration data", details: error.errors });
      }
      
      // Ensure we always send JSON
      if (!res.headersSent) {
        res.status(500).json({ 
          error: "Failed to register user",
          message: error instanceof Error ? error.message : String(error)
        });
      }
    }
  });

  // Login
  app.post("/api/auth/login", async (req, res) => {
    try {
      const data = loginSchema.parse(req.body);

      // Get user by email
      const user = await storage.getUserByEmail(data.email);
      if (!user) {
        return res.status(401).json({ error: "Invalid email or password" });
      }

      // Verify password
      const isValid = await verifyPassword(data.password, user.passwordHash);
      if (!isValid) {
        return res.status(401).json({ error: "Invalid email or password" });
      }

      // Check if user is active
      if (!user.isActive) {
        return res.status(403).json({ error: "Account is inactive" });
      }

      // Get user's organizations
      const userOrgs = await storage.getUserOrganizations(user.id);
      
      // Set session
      req.session.userId = user.id;
      if (userOrgs.length > 0) {
        // Set first organization as default
        req.session.organizationId = userOrgs[0].organizationId;
      }

      log(`User logged in: ${user.email}`, "auth");

      res.json({
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        },
        organizations: userOrgs.map(uo => ({
          id: uo.organizationId,
          role: uo.role,
        })),
        currentOrganizationId: req.session.organizationId,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        log(`Validation error in login: ${JSON.stringify(error.errors)}`, "error");
        return res.status(400).json({ error: "Invalid login data", details: error.errors });
      }
      log(`Error during login: ${error instanceof Error ? error.message : String(error)}`, "error");
      res.status(500).json({ error: "Failed to login" });
    }
  });

  // Logout
  app.post("/api/auth/logout", (req, res) => {
    const userId = req.session.userId;
    req.session.destroy((err) => {
      if (err) {
        log(`Error destroying session: ${err.message}`, "error");
        return res.status(500).json({ error: "Failed to logout" });
      }
      log(`User logged out: ${userId}`, "auth");
      res.clearCookie("connect.sid");
      res.json({ message: "Logged out successfully" });
    });
  });

  // Get current user
  app.get("/api/auth/me", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const user = await storage.getUser(req.session.userId);
      if (!user) {
        req.session.destroy(() => {});
        return res.status(401).json({ error: "User not found" });
      }

      const userOrgs = await storage.getUserOrganizations(user.id);
      const organizations = await Promise.all(
        userOrgs.map(uo => storage.getOrganization(uo.organizationId))
      );

      res.json({
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        },
        organizations: organizations.filter(Boolean).map(org => ({
          id: org!.id,
          name: org!.name,
          role: userOrgs.find(uo => uo.organizationId === org!.id)?.role || "member",
        })),
        currentOrganizationId: req.session.organizationId,
      });
    } catch (error) {
      log(`Error getting current user: ${error instanceof Error ? error.message : String(error)}`, "error");
      res.status(500).json({ error: "Failed to get user information" });
    }
  });

  // Switch organization
  app.post("/api/auth/switch-organization", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const { organizationId } = z.object({
        organizationId: z.string(),
      }).parse(req.body);

      // Verify user has access to this organization
      const userOrgs = await storage.getUserOrganizations(req.session.userId);
      const hasAccess = userOrgs.some(uo => uo.organizationId === organizationId);

      if (!hasAccess) {
        return res.status(403).json({ error: "Access denied to this organization" });
      }

      req.session.organizationId = organizationId;
      log(`User ${req.session.userId} switched to organization ${organizationId}`, "auth");

      const organization = await storage.getOrganization(organizationId);
      res.json({
        organization: organization ? {
          id: organization.id,
          name: organization.name,
        } : undefined,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid organization ID" });
      }
      log(`Error switching organization: ${error instanceof Error ? error.message : String(error)}`, "error");
      res.status(500).json({ error: "Failed to switch organization" });
    }
  });
}

