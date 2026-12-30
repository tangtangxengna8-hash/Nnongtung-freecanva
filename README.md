# NONGTUNG CANVA FREE

Starter website: customer mission page + password-protected admin stock manager.

## 1) Create Supabase database
1. Create a project at https://supabase.com
2. Open SQL Editor and run all contents of `supabase.sql`.
3. In Project Settings → API, copy Project URL and `service_role` key. Keep the service role key secret.

## 2) Run locally
Install Node.js 20 or newer. In this folder run:
```bash
npm install
```
Set environment variables (do not share the service role key):
```bash
# macOS/Linux
export SUPABASE_URL="https://YOURPROJECT.supabase.co"
export SUPABASE_SERVICE_ROLE_KEY="YOUR_SERVICE_ROLE_KEY"
export ADMIN_PASSWORD="choose-a-long-unique-password"
npm start
```
Windows PowerShell:
```powershell
$env:SUPABASE_URL="https://YOURPROJECT.supabase.co"
$env:SUPABASE_SERVICE_ROLE_KEY="YOUR_SERVICE_ROLE_KEY"
$env:ADMIN_PASSWORD="choose-a-long-unique-password"
npm start
```
Open http://localhost:3000 for customers and http://localhost:3000/admin.html for admin.

## 3) Deploy on Render
1. Upload this project to a private GitHub repository.
2. In Render choose New → Web Service and connect the repository.
3. Runtime: Node. Build Command: `npm install`. Start Command: `npm start`.
4. Add Environment Variables: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_PASSWORD`.
5. Deploy. Open the Render URL; add `/admin.html` for admin.

## 4) Add stock
In Admin, paste invite URLs separated by semicolons, e.g.
`https://invite.example/one;https://invite.example/two;https://invite.example/three`
Then click save stock.

## Important limitations and security
- The customer page uses a checkbox self-confirmation. Clicking a link cannot prove that a user followed or reposted on X. Do not advertise it as automatic verification. Real verification needs a supported X API integration and appropriate permissions.
- Only add Canva invite URLs that you are authorized to distribute and that comply with Canva's current plan terms. This app does not create or grant Canva Pro subscriptions.
- Use a long admin password. Never expose the Supabase service-role key in frontend code or GitHub.
- This starter does not collect customer identity or prevent the same person from claiming again from another browser/device. Add identity verification/rate limiting before a public launch.
