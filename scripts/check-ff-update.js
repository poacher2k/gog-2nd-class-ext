// Fails fast if Firefox Developer Edition has a downloaded update waiting to be
// installed. Otherwise web-ext launches Firefox, Firefox runs its updater first
// (macOS admin-password prompt), never opens its debugger port, and web-ext
// times out with ECONNREFUSED.
const fs = require("fs");
const path = require("path");
const os = require("os");

if (process.platform !== "darwin") process.exit(0);

const updateDir = path.join(
  os.homedir(),
  "Library/Caches/Mozilla/updates/Applications/Firefox Developer Edition/updates",
);
const statusFile = path.join(updateDir, "0", "update.status");

let status = "";
try {
  status = fs.readFileSync(statusFile, "utf8").trim();
} catch {
  process.exit(0); // nothing staged
}

if (/^(pending|applied)/.test(status)) {
  console.error(`
Firefox Developer Edition has an update waiting to be installed (status: ${status}).
web-ext would hang on the updater. Open Firefox Developer Edition and restart it
to finish the update (Menu > Help > About), then run this again.

If the update keeps coming back at the version you already have, quit Firefox and
delete the leftover update:
  rm -rf "${path.join(updateDir, "0")}"
`);
  process.exit(1);
}
