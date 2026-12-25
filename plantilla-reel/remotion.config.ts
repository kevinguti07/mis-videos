import { existsSync, readdirSync } from "node:fs";
/**
 * Note: When using the Node.JS APIs, the config file
 * doesn't apply. Instead, pass options directly to the APIs.
 *
 * All configuration options: https://remotion.dev/docs/config
 */

import { Config } from "@remotion/cli/config";

Config.setRspack(true);
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setDefaultPremountInSeconds(2);
// En la nube usa el navegador preinstalado; en otro equipo, Remotion descarga el suyo.
const base = "/opt/pw-browsers";
const dir = existsSync(base) ? readdirSync(base).find((d) => d.startsWith("chromium_headless_shell-")) : undefined;
if (dir) Config.setBrowserExecutable(`${base}/${dir}/chrome-headless-shell-linux64/chrome-headless-shell`);
