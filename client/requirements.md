## Packages
framer-motion | Smooth animations for professional feel
lucide-react | Iconography (already in base, but confirming usage)

## Notes
The app is primarily a headless integration.
Frontend connects to /api/status/:locationId to check integration health.
OAuth callbacks happen server-side but redirect users to /success or /error pages.
