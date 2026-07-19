#!/bin/bash
# LBH → Figma: capture remaining 5 pages into existing file
# File: https://www.figma.com/design/LYYp2peJXbukQcR8a5tj8q
#
# Double-click to run. Opens each page in your browser with a Figma capture ID.
# Wait for each tab to show "Capture submitted" before the next one opens.

SITE_DIR="$(cd "$(dirname "$0")" && pwd)"
PORT=8191
EP="https%3A%2F%2Fmcp.figma.com%2Fmcp%2Fcapture"
DELAY=2500

# Check if server is already running on port
if ! lsof -ti:$PORT &>/dev/null; then
  echo "Starting local server on port $PORT..."
  cd "$SITE_DIR"
  python3 -m http.server $PORT &>/tmp/lbh-server.log &
  sleep 1
else
  echo "Server already running on port $PORT ✓"
fi

BASE="http://localhost:$PORT"

echo ""
echo "Opening pages for Figma capture..."
echo "(Each tab will show a capture toolbar — wait for it to say 'Submitted' before continuing)"
echo ""

# 1. Mourning Wood PDP
CID="8ff11e3c-8d3c-4f7b-97a8-ea56632b5cf0"
echo "1/5 → Mourning Wood PDP"
open "${BASE}/products/mourning-wood.html#figmacapture=${CID}&figmaendpoint=${EP}%2F${CID}%2Fsubmit&figmadelay=${DELAY}"
sleep 4

# 2. Build Your House
CID="41c770bc-cf05-4f26-a0df-d54d1f353e86"
echo "2/5 → Build Your House"
open "${BASE}/build-your-house.html#figmacapture=${CID}&figmaendpoint=${EP}%2F${CID}%2Fsubmit&figmadelay=${DELAY}"
sleep 4

# 3. Quiz
CID="5d7892cf-666c-48d4-80a8-f70ad33767f4"
echo "3/5 → Quiz"
open "${BASE}/quiz.html#figmacapture=${CID}&figmaendpoint=${EP}%2F${CID}%2Fsubmit&figmadelay=${DELAY}"
sleep 4

# 4. The House
CID="9d7632b5-6750-4639-8b6a-5f6a5b2b0829"
echo "4/5 → The House"
open "${BASE}/the-house.html#figmacapture=${CID}&figmaendpoint=${EP}%2F${CID}%2Fsubmit&figmadelay=${DELAY}"
sleep 4

# 5. Journal
CID="671a6197-7f9c-4fa9-a1ab-d599aa6fb48c"
echo "5/5 → Journal"
open "${BASE}/journal.html#figmacapture=${CID}&figmaendpoint=${EP}%2F${CID}%2Fsubmit&figmadelay=${DELAY}"

echo ""
echo "All 5 pages opened. Check your browser — each tab should show the Figma capture toolbar."
echo "Once all say 'Submitted', open your Figma file:"
echo "https://www.figma.com/design/LYYp2peJXbukQcR8a5tj8q"
