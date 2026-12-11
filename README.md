# Printly Campus

## Run locally with MongoDB Atlas

1. Create a MongoDB Atlas cluster and database user, then allow your development machine's IP address in the Atlas network access list.
2. Copy `.env.example` to `.env`. Replace `MONGODB_URI` with the Atlas connection string and URL-encode any special characters in the database user's password.
3. Set `SESSION_SECRET` to a unique random value of at least 32 bytes. Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` to the administrator account you want created. The server stores only a bcrypt hash of this password. Keep `.env` private and never commit it.
4. Run `npm run dev`. The Vite frontend and API start together. The server creates the configured administrator account only if it does not already exist.

For production, build the frontend with `npm run build`, then start the Express server with `npm start`. Configure the same environment variables in the hosting provider's secret/environment settings, and deploy the Express server to a host that can reach MongoDB Atlas. Serve the app over HTTPS so the session cookie is secure.

Uploaded print documents are saved by the Express API in the `file history/` directory on the server. Use persistent storage if your production host has an ephemeral filesystem.

User accounts are stored in MongoDB with bcrypt password hashes. Browser storage is not used for account credentials or authentication sessions.

Accounts created by the previous browser-only demo are not imported; create those accounts again through the new registration form.
# Printly
