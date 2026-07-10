@echo off
cd /d %~dp0
node scripts/setup.mjs
node scripts/server.mjs
