# Backend Architecture Constraints
- The backend architecture must be provider-independent.
- Do not hardcode Supabase-specific logic or use vendor-locked BaaS SDKs directly on the client if it prevents migration.
- All server endpoints must be configurable via environment variables.
- Ensure the application can easily migrate to a self-hosted PostgreSQL server or any cloud VPS without changing the app's core code.
- Prefer standard Express/Node.js endpoints connecting to standard PostgreSQL (using tools like Drizzle or standard PG drivers) over Supabase-specific client libraries if it helps maintain provider-independence.
