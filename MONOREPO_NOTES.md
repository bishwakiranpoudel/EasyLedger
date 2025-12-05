# Monorepo Architecture - Backend & Frontend Together

## Current Setup

This project uses a **monorepo** structure where both backend and frontend share the same repository:

```
EasyLedger/
├── backend/          # Express.js API server
├── frontend/         # React application
├── shared/           # Shared TypeScript types & schemas
└── package.json      # Single dependency management
```

## ✅ Advantages of This Approach

### 1. **Shared Code**
- Types and schemas in `shared/` are used by both frontend and backend
- No need to duplicate interfaces or validation schemas
- Type safety across the entire stack

### 2. **Simplified Development**
- Single `npm install` installs all dependencies
- Shared tooling (TypeScript, ESLint, etc.)
- Easier to keep versions in sync

### 3. **Better Type Safety**
- Frontend can use exact same types as backend
- Zod schemas validate on both sides
- Compile-time errors catch mismatches early

### 4. **Easier Refactoring**
- Change a type in `shared/` and both sides update
- No need to sync separate repositories
- Atomic commits for related changes

## ⚠️ Considerations & Limitations

### 1. **Deployment Options**

**Option A: Deploy Together (Current Setup)**
- ✅ Simplest - one deployment unit
- ✅ Single server serves both API and frontend
- ❌ Can't scale frontend/backend independently
- ❌ Frontend rebuilds on backend changes

**Option B: Separate Deployments (Future)**
- Split into separate repos or use build artifacts
- Deploy frontend to CDN (Vercel, Netlify)
- Deploy backend separately (Heroku, AWS, etc.)
- More complex but more scalable

### 2. **Build Process**

**Development:**
- Vite dev server runs as middleware in Express
- Hot module replacement (HMR) works seamlessly
- Single port serves everything

**Production:**
- Frontend builds to `dist/public/`
- Express serves static files from `dist/public/`
- Backend bundles separately to `dist/index.js`

### 3. **Dependency Management**

**Current:**
- Single `package.json` for everything
- All dependencies installed together
- Can lead to larger `node_modules`

**Alternative (if needed):**
- Use workspace packages (npm/yarn workspaces)
- Separate `package.json` files
- More complex but better dependency isolation

## 🔧 How It Works

### Development Mode

1. Express server starts on port 5000
2. Vite runs in middleware mode
3. Express proxies frontend requests to Vite
4. Hot reload works for both frontend and backend

```typescript
// Development: Vite middleware handles frontend
if (NODE_ENV === "development") {
  await setupVite(app, server); // Vite dev server as middleware
}
```

### Production Mode

1. Frontend builds to `dist/public/`
2. Express serves static files from `dist/public/`
3. Backend serves API from `/api/*` routes
4. SPA routing handled by serving `index.html` for all non-API routes

```typescript
// Production: Serve static built files
if (NODE_ENV === "production") {
  serveStatic(app); // Serve from dist/public/
}
```

## 📦 Build Output Structure

```
dist/
├── index.js          # Compiled backend
└── public/           # Built frontend
    ├── index.html
    ├── assets/
    └── ...
```

## 🚀 Deployment Strategies

### Single Server (Current)
```bash
npm run build        # Builds both
npm run start        # Starts Express serving everything
```

### Separate Deployments (Future)
```bash
# Build frontend separately
cd frontend && npm run build

# Deploy frontend to CDN
# Deploy backend to server

# Configure CORS if domains differ
```

## 🔐 Security Considerations

### Current Setup
- ✅ API routes are prefixed with `/api/`
- ✅ Static files only served in production
- ⚠️ Backend code structure visible in repo (acceptable for open source)

### Best Practices
- Keep sensitive config in environment variables
- Use `.env` files (gitignored)
- API routes properly separated from static routes

## 📝 Migration Path (If Needed)

If you later want to separate them:

1. **Keep Types Shared**
   - Move `shared/` to separate npm package
   - Or use git submodules
   - Or publish to private registry

2. **Separate Builds**
   - Frontend: Build and deploy to CDN
   - Backend: Deploy to server
   - Configure CORS for cross-origin requests

3. **Update API Calls**
   - Change relative URLs to absolute
   - Update environment variables
   - Configure API base URL

## ✅ Recommendation

**For your use case, the monorepo is PERFECT because:**
- Small to medium-sized application
- Shared types are crucial
- Simplified deployment
- Single codebase to maintain
- Type safety across stack

**Consider separating only if:**
- Frontend needs to be on a CDN for performance
- Need to scale frontend/backend independently
- Multiple teams working on different parts
- Different deployment schedules required

## 🐛 Known Issues & Fixes

### Fixed Issues:
- ✅ Static file path mismatch (fixed - now points to `dist/public`)
- ✅ Windows socket binding issues (fixed)
- ✅ Error handling improved

### Current Status:
- ✅ Development mode: Works perfectly
- ✅ Production build: Correctly configured
- ✅ Static serving: Path fixed to match build output

## 📚 Resources

- [Monorepo Tools Comparison](https://monorepo.tools/)
- [Vite SSR Guide](https://vitejs.dev/guide/ssr.html)
- [Express Static Files](https://expressjs.com/en/starter/static-files.html)

---

**Bottom Line:** Your monorepo setup is solid and well-architected. The only issue was a path mismatch which is now fixed!

