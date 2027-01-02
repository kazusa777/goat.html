@echo off
cd /d "%~dp0"
node scripts\wallpapers.cjs || (pause & exit /b 1)
node scripts\markdown.cjs || (pause & exit /b 1)
start "" "site\home.html"
echo Keep this window open for wallpaper sync. Ctrl+C to stop.
node scripts\wallpapers.cjs --watch
