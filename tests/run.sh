#!/bin/sh
# tests/run.sh <folder of blocks.py>: runs the README example and the MCP server with `npx -y hyperseven-design`.
# SEALED=1 says that only the npm registry can be reached, like on many cloud machines of AI agents.
set -eu
B=$(cd "$1" && pwd); HERE=$(cd "$(dirname "$0")" && pwd)
echo "=== $(uname -sm), node $(node --version)"
if [ "${SEALED:-}" ]; then
  if node -e 'fetch("https://hypersevenlabs.com/latest-design.json").then(() => process.exit(0), () => process.exit(1))'; then echo "the internet is open"; exit 1; fi
fi
cd "$(mktemp -d)"; ds() { npx -y hyperseven-design "$@"; }
echo "=== First command, no install step"; V=$(ds --version); echo "$V"; case "$V" in "hyperseven-design "[0-9]*) ;; *) exit 1;; esac; ds where
echo "=== The example, as written"; cp "$B/poster.json" .; sh -e "$B/poster.sh" | tee out.txt
[ "$(head -c 4 poster.pdf)" = "%PDF" ]; [ -s look.png ]; ls -l
echo "=== No Korean without a Korean locale"; ds --help > help.txt; node -e 'const t=require("fs").readFileSync("help.txt","utf8")+require("fs").readFileSync("out.txt","utf8");const k=t.match(/.*[가-힣].*/g);if(k){console.error(k.slice(0,5).join("\n"));process.exit(1)}'
echo "=== The words of a Korean poster"; ds new ko.ond --board A4 > /dev/null; ds apply ko.ond '[{"op":"add_text","x":"20mm","y":"20mm","w":"170mm","h":"40mm","text":"동네 책방 여는 날","size":"40pt"}]' -o ko.png > /dev/null; ds text ko.ond | grep '동네 책방 여는 날'
echo "=== A mistyped command"; code=0; ds exprot poster.ond || code=$?; echo "exit $code"; [ "$code" = 2 ]
echo "=== MCP server"; node "$HERE/mcp.mjs" npx -y hyperseven-design mcp
if [ "$(uname)" = Linux ]; then
  echo "=== The fixed folder"; ds install; "$HOME/.local/opt/hyperseven-design/hyperseven-design" --version
  echo "=== From a folder that cannot be written"; app=$(dirname "$(ds where)"); chmod -R a-w "$app"; ds outline poster.ond > /dev/null; chmod -R u+w "$app"
fi
echo "ALL PASSED"
