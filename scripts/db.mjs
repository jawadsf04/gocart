// Starts a local MongoDB for development. Data is kept in your home folder, in .gocart-db
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

const windowsDir = 'C:\\Program Files\\MongoDB\\Server'
const installed = existsSync(windowsDir)
    ? readdirSync(windowsDir).map((v) => join(windowsDir, v, 'bin', 'mongod.exe')).filter(existsSync).pop()
    : null

const dataDir = join(homedir(), '.gocart-db')
mkdirSync(dataDir, { recursive: true })
console.log(`Starting MongoDB on port 27017. Data folder: ${dataDir}\nKeep this window open. Press Ctrl+C to stop.`)

spawn(installed ?? 'mongod', ['--dbpath', dataDir, '--bind_ip', '127.0.0.1', '--port', '27017', '--quiet'], { stdio: ['ignore', 'ignore', 'inherit'] })
    .on('error', () => console.error('MongoDB was not found. Install it from https://www.mongodb.com/try/download/community'))
    .on('exit', (code) => { if (code) console.error(`MongoDB stopped (code ${code}). Is it already running?`) })
