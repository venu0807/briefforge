PM2 runs `next start` on port 3000 from `/home/venu/Proposals/jarvis-dashboard` (different project). If the dev server at `briefforge` returns 404 on API routes (especially catch-alls like `[...nextauth]`), it means PM2's stale process is holding the port.

Fix: `pm2 stop 0` or `fuser -k 3000/tcp` then restart `npx next dev -p 3000`.
