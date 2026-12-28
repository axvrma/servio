# Servio

![Servio desktop workspace](docs/screenshots/desktop-workspace.png)

A desktop application for managing and monitoring server processes with auto-restart and notifications.

## Features

- **Process Management**: Easily start, stop, restart, and manage multiple server processes from the app or tray menu.
- **Configurable Restart Delay**: Restart waits for the command to stop, then waits 5 seconds before starting it again. Change the delay in Settings (0–3600 seconds); it also applies to automatic restarts. Stop or Stop All cancels a pending restart.
- **Monitoring & Auto-Restart**: Keep track of your processes and ensure they automatically restart on failure.
- **Notifications**: Get real-time alerts about process state changes.
- **Modern User Interface**: Built with React and Material UI (MUI) for a clean, intuitive experience.
- **Cross-Platform**: Powered by Electron to run seamlessly on your desktop.

## Tech Stack

- [Electron](https://www.electronjs.org/)
- [React](https://react.dev/)
- [Material UI (MUI)](https://mui.com/)
- Webpack & Babel
- Electron Forge

## Project Structure

- `src/main/` - Electron main process code (`main.js`, `preload.js`).
- `src/renderer/` - React frontend code for the application's user interface.
- `src/terminal/` - Terminal-related functionality (if applicable).
- `assets/` - Static assets and icons used within the app.

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (Ensure you have a recent version installed)
- npm (Comes with Node.js)
- Node.js 24 (`nvm use` uses the checked-in .nvmrc)

### Installation

Clone the repository and install the dependencies:

```bash
# Install dependencies
npm install
```

### Running Locally

To start the application in development mode:

```bash
npm start
```

### Building and Packaging

To package the application for your operating system:

```bash
npm run package
```

To make distribution bundles (e.g., `.dmg`, `.zip`, `.deb`, `.rpm`, `.exe` based on your OS):

```bash
npm run make
```

You can also run `npm run build` to create distribution bundles. Package and Make compile the current renderer first.

## License

Licensed under the [Apache License 2.0](LICENSE). Copyright 2026 [Abhishek Verma](https://axvrma.com).

You are welcome to use, change and share this code. If you redistribute it or something built from it, keep the license and the attribution in [NOTICE](NOTICE), and state what you changed. Suggested credit:

> Based on [Servio](https://github.com/axvrma/servio) by [Abhishek Verma](https://axvrma.com)

Bundled fonts keep their own licenses, included in `assets/fonts`.

## Desktop experience

The app shares the website’s dark charcoal and sage design, local Geist fonts, original branding, process cards, and terminal styling. It includes search, filters, pointer/keyboard reordering, a dedicated output workspace, and polished settings and process dialogs. See [desktop implementation notes](docs/DESKTOP_REDESIGN.md) and [verification results](docs/DESKTOP_VERIFICATION.md).

Run `npm test` for the process/configuration suite and `npm run test:ui` for real Electron UI tests. UI tests use temporary projects and leave your saved workspace unchanged.
