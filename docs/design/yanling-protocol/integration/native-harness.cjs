// Test adapter only: an isolated appData/profile and hidden native window.
// The compiled production Main and Preload are loaded unchanged.
const { app, BrowserWindow } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const value = (name) =>
  process.argv
    .find((arg) => arg.startsWith(`${name}=`))
    ?.slice(name.length + 1);
const appData = value('--test-app-data');
const entry = value('--test-main');
if (!appData || !entry)
  throw new Error('Native check requires explicit isolated paths');
fs.mkdirSync(appData, { recursive: true });
app.setPath('appData', appData);
// Let each real Main derive its default profile; guard before any lock/window.
const requestLock = app.requestSingleInstanceLock.bind(app);
app.requestSingleInstanceLock = (...args) => {
  const profile = path.resolve(app.getPath('userData'));
  if (!profile.startsWith(path.resolve(appData) + path.sep)) {
    app.setPath('userData', path.join(appData, 'guarded-profile'));
    throw new Error('Native check refused a profile outside isolated appData');
  }
  return requestLock(...args);
};
BrowserWindow.prototype.show = function () {}; // Never open a visible helper window.
app.on('browser-window-created', (_event, window) =>
  window.webContents.setBackgroundThrottling(false),
);
require(entry);
