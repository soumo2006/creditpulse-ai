# CreditPulse AI deployment

## Render API

1. Push the project to a GitHub repository. Keep `.env`, `venv/`, `node_modules/`, and build output out of Git; `.gitignore` covers these paths.
2. In Render, create a **Blueprint** from the repository root. Render will use `render.yaml` to install `backend/requirements.txt`, start Uvicorn, and check `/api/health`.
3. Set the Blueprint's `GROQ_API_KEY` to the key used by `fintech_advisor.py`. Do not commit the key or put it in a frontend variable.
4. After the Vercel site is deployed, set `FRONTEND_ORIGINS` on Render to its exact HTTPS origin, for example `https://creditpulse-ai.vercel.app`. Add additional trusted origins as a comma-separated list. Do not include paths or a trailing slash.

The Render service needs the repository root as its working directory so it can load `credit_risk_lgb_bundle.pkl` and `fintech_advisor.py`.

## Vercel frontend

1. Import the same GitHub repository in Vercel and set **Root Directory** to `frontend`.
2. Add the production environment variable `VITE_API_BASE_URL` with the Render service's base URL, for example `https://creditpulse-api.onrender.com` (no `/api` suffix).
3. Deploy or redeploy the frontend after setting the variable.
4. Copy the deployed Vercel HTTPS origin into Render's `FRONTEND_ORIGINS` setting, then redeploy the Render service.

Vercel uses `frontend/vercel.json` to build the Vite app and serve client-side routes. The API URL is embedded at build time, so redeploy Vercel whenever it changes. The app displays a configuration error rather than silently trying `localhost` if this variable is missing in production.

## Verify

- Open `https://<render-service>.onrender.com/api/health`; expect `{"status":"ok"}`.
- Open the Vercel URL, run a demo assessment, and confirm the risk and advisor tabs load.
- Render's free web service may sleep while idle, so the first request after inactivity can take longer.
