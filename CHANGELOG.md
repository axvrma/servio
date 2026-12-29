# Changelog

## 1.1.0

- Redesigned workspace with search, status filters, reordering, process editing and a new look.
- Adds restart controls, live process output and separate log windows with search and stdout/stderr filters.
- Quitting now waits for running processes to stop, so none are left behind.
- Updates Electron from 26 to 45 and clears known advisories in production packages.
- Fixes the macOS app's signature, which could make a downloaded copy appear damaged.
- Licenses Servio under Apache 2.0, with attribution in `NOTICE`. Versions already released under MIT stay under MIT.

Saved processes from earlier versions are kept. The macOS app is not notarized. As before, it sends usage analytics to PostHog.
