import { randomBytes, scrypt } from "node:crypto";
import { promisify } from "node:util";
import readline from "node:readline";
import { Writable } from "node:stream";

const derive = promisify(scrypt);
const mutedOutput = new Writable({ write(_chunk, _encoding, callback) { callback(); } });
const input = readline.createInterface({ input: process.stdin, output: mutedOutput, terminal: Boolean(process.stdin.isTTY) });
if (process.stdin.isTTY) process.stderr.write("Admin password (at least 12 characters, input hidden): ");
const password = await new Promise((resolve) => input.question("", resolve));
input.close();
if (process.stdin.isTTY) process.stderr.write("\n");
if (typeof password !== "string" || password.length < 12) throw new Error("Use an admin password with at least 12 characters.");
const salt = randomBytes(16);
const digest = await derive(password, salt, 64);
console.log(`scrypt$${salt.toString("base64url")}$${digest.toString("base64url")}`);
