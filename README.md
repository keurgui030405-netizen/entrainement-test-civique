
  # Civic Exam Prep App Mockup

  This is a code bundle for Civic Exam Prep App Mockup. The original project is available at https://www.figma.com/design/Nbakb8EK0c4SnONj6E641u/Civic-Exam-Prep-App-Mockup.

  ## Running the code

  Run `npm i` to install the dependencies.

  Run `npm run dev` to start the development server.

## Validation

The project exposes repeatable checks for the consolidated application:

```bash
npm run typecheck
npm run test
npm run validate:data
npm run build
```

Or run the complete validation sequence with:

```bash
npm run validate
```

HTTPS is used automatically when `localhost+2-key.pem` and `localhost+2.pem`
are present. Without those local certificate files, Vite falls back to HTTP.

For testing from a phone on the same Wi-Fi, use HTTP explicitly in PowerShell:

```powershell
$env:CIVIC_DEV_HTTPS = 'false'
$env:CIVIC_DEV_TUNNEL = 'true'
npm run dev -- --host 0.0.0.0
```

Then open `http://<IPv4-du-PC>:5173` on the phone.

The dataset validator accepts the six source lesson records whose explanation
is explicitly `null`; the application preserves that source value.
  
