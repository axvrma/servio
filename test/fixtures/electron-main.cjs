// An isolated real-Electron harness. Never changes the developer's workspace or login items.
const { app, session, Notification } = require('electron');
if (!process.env.SERVIO_TEST_USER_DATA) throw new Error('Missing isolated test directory');
app.setPath('userData', process.env.SERVIO_TEST_USER_DATA);
app.setLoginItemSettings = () => {};
Notification.isSupported = () => false;
app.getVersion = () => require('../../package.json').version;
app.on('ready', () => {
  session.defaultSession.webRequest.onBeforeRequest((details, callback) =>
    callback({ cancel: /^https?:/.test(details.url) }),
  );
});
require('../../src/main/main.js');
