# Lin AI Tools changelog

## [1.0.17] - 2026-12-25

- Switch the Windows and macOS updater to the `LinXiAI-CN` GitHub address while retaining signature compatibility with existing installations.

## [1.0.16] - 2026-12-23

- Improve Antigravity Google authorization using the official agy CLI, code confirmation, token renewal, quota refresh and account switching.
- Restore Google account configuration and restart the desktop client when switching away from an API provider.
- Fix the Windows background authorization worker, Antigravity pagination and macOS Universal DMG detach retries.

## [1.0.14] - 2026-12-21

- Publish the Lin AI Tools source and enable automated signed Windows x64 and macOS Universal releases with the existing update channel.

## [1.0.13] - 2026-12-21

- Prevent version badges from overlapping the shop banner at narrow window widths.

## [1.0.12] - 2026-12-21

- Make the QQ group number a copy button with clipboard feedback.

## [1.0.11] - 2026-12-21

- Display QQ group 3 (547602750) in the shop banner.

## [1.0.10] - 2026-12-21

- Enlarge the shop banner with blue-violet styling, GPT / Codex, Gemini, and Muse store offerings, a referral coupon, and responsive sizing.

## [1.0.9] - 2026-12-21

- Sync upstream through v1.0.10, including Antigravity provider and account management, searchable paginated Gemini model catalogs, and clearer Google desktop registration guidance.
- Integrate Codex account switching, session recovery, local API compatibility, routing and credential-locking improvements.
- Keep the Lin AI Tools page layout, shop links, existing data location and independent update channel.
- Fix version synchronization for the shared Cargo lockfile.

## [1.0.8] - 2026-12-20

- Added a themed Lin AI Shop banner to the center of the Codex account and API service page headers. The existing shop visibility setting controls both links.

## [1.0.6] - 2026-12-19

- Walk through all four Codex onboarding steps with Next, without signing in. The last step places a sample account beside the default API service card at the same size. Click its triangular launch button to finish the demo.
- The seven actions at the bottom of the API service card are larger and evenly spaced. Their order and behavior stay the same.
- This release includes Windows, macOS, and Linux packages, Linux CLI archives, and desktop updater files.

[Desktop source and notices](NOTICE.md)

## [1.0.5] - 2026-12-19

- New installations open on Codex. The guide walks through adding an account, authorizing it in the browser, and finding its launch button.
- Codex API Service has its own guide to members, client keys, the service switch, and the connection address. Skip either guide at any time or replay it from the question mark beside Account Management.
- The default window fits three account cards per row. Speed controls sit on the right, and navigation actions move into More as the window narrows.
- The sidebar can collapse. When expanded, a faint note indicates that more AI features are in development. The README includes a four-step illustrated installation guide.

This release includes the Windows x64 setup executable. Existing x64 setup installations can upgrade using Check for updates in the sidebar.

[Source and attribution](NOTICE.md)

## [1.0.4] - 2026-12-19

- Windows opens the regular Codex desktop app without prompting for Skydive.
- Fixed the browser launch error when adding an account. The system default, installed browsers, and custom browsers are available again.
- Enlarged toolbar and card actions, emphasized Add account, shortened the search field, and increased padding.
- The API service now occupies the first grid cell. Its empty illustration remains, with network scope and speed controls in the footer.

This release provides the Windows x64 setup executable. Use Check for updates in the sidebar to upgrade.

[Source and attribution](NOTICE.md)

## [1.0.3] - 2026-12-19

- Choose app or Skydive when the Windows Store installation registers both Codex entries. The choice applies to default and managed desktop launches.
- Scroll the account list with pagination anchored at the bottom. The API account status sits beside its value, and the sidebar features the robot logo.
- Updated Windows installer and shortcut icons.
- Choose or migrate the backup directory, select a background or local image, and adjust general preferences in Settings.

This release provides the Windows x64 setup executable. Existing setup.exe installations can use Check for updates in the sidebar.

[Source and attribution](NOTICE.md)

## [1.0.2] - 2026-12-19

### Windows update test

- Updated the app icon and both color themes. The accounts view now groups navigation, controls, local API status and quota information into distinct sections.
- Refreshed API service, proxy, floating window, onboarding and settings views.
- Windows only. Existing Windows installations can check for updates from the lower-left corner. [Version 1.0.1](https://api.github.com/repositories/1502357908/releases/tags/v1.0.1) remains available for macOS and Linux.

[Source and attribution](NOTICE.md)

## [1.0.1] - 2026-12-18

### Added

- Manage Codex accounts, inspect quota resets and work with sessions and isolated instances.
- Configure local API service members, keys and models. Review requests and usage in one place.
- Check for desktop updates and start a signature-verified download and installation with one click.

Choose `x64-setup.exe` for most Windows PCs or `universal.dmg` for macOS. On Linux, choose the AppImage, DEB or RPM for your architecture. These builds lack Windows publisher signing and Apple notarization. Your system may display a security warning.

[Desktop source and attribution](NOTICE.md)
