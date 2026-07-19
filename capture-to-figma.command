#!/bin/bash
# LBH → Figma capture launcher
# Double-click this file to start a local server and open the Figma capture flow.
# It will capture: Homepage, PDP (Mourning Wood), Build Your House, Quiz, The House, Journal

SITE_DIR="$(cd "$(dirname "$0")" && pwd)"
PORT=8191

# Kill any existing server on this port
lsof -ti:$PORT | xargs kill -9 2>/dev/null

# Start server
cd "$SITE_DIR"
python3 -m http.server $PORT &
SERVER_PID=$!
echo "Server started (PID $SERVER_PID) at http://localhost:$PORT"
sleep 1

# Open homepage with Figma capture ID
CAPTURE_ID="86e9390b-0907-4126-8d14-80ede41a2257"
ENDPOINT="https%3A%2F%2Fmcp.figma.com%2Fmcp%2Fcapture%2F${CAPTURE_ID}%2Fsubmit"
URL="http://localhost:${PORT}/index.html#figmacapture=${CAPTURE_ID}&figmaendpoint=${ENDPOINT}&figmadelay=2000"

echo ""
echo "Opening homepage for Figma capture..."
echo "URL: $URL"
echo ""
open "$URL"

echo "Done. Once Figma finishes importing, come back to Claude to capture the remaining pages."
echo "(Press Ctrl+C to stop the server when finished.)"

# Keep server alive
wait $SERVER_PID
