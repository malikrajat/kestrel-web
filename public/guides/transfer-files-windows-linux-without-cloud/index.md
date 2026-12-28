# Move files between Windows and Linux without the cloud.

> Practical ways to move files between a Windows 11 PC and a Linux machine on the same network without a cloud account, including Kestrel's opt-in Nearby Transfer and its limits.

- Canonical URL: https://kestrel.rajatmalik.dev/guides/transfer-files-windows-linux-without-cloud/
- Full site Markdown: https://kestrel.rajatmalik.dev/llms-full.txt
- Machine-readable facts: https://kestrel.rajatmalik.dev/kestrel.json
- Generated from the rendered page on 2026-12-26.

---

Guide · Windows ↔ Linux
You have a Windows 11 PC and a Linux machine on the same desk or the same home network. Moving a folder between them should not require uploading it to a server in another country. There are several local options — a USB drive, a shared folder, SFTP, a sync tool or Kestrel’s opt-in Nearby Transfer. Here is how they compare and how Nearby Transfer actually works, including what it does not do yet.

## The local options at a glance
| Method | Good for | Things to know |
| --- | --- | --- |
| USB drive / external SSD | Large one-off transfers, machines that never share a network. | Needs exFAT or another filesystem both OSes read; remember to eject safely. |
| SMB / shared folder | Permanent shared folders; browsing remote files in place. | Needs Samba or Windows sharing configured; permissions and firewall rules are on you. Kestrel can map and browse SMB shares using the OS. |
| SFTP / SCP (OpenSSH) | Scripted or repeatable transfers over SSH; Linux servers. | Needs an SSH server on the Linux side; command-line first, though file managers can mount it. |
| Syncthing or similar | Continuous two-way sync of folders between devices. | A separate third-party tool to install and keep running; sync is not the same as an explicit send. |
| Kestrel Nearby Transfer | Sending selected files or whole folders directly from one Kestrel device to another on the same LAN. | Opt-in on both devices, no account or relay, encrypted TLS with a pairing code. Interrupted transfers do not resume yet. |
None of these is “best” for every job. If you just want to push a project folder from a Windows 11 laptop to a Fedora desktop on the same Wi-Fi, Nearby Transfer is the shortest path that keeps the bytes on your network.

## How Kestrel Nearby Transfer works
- **Off by default.** A fresh Kestrel install is not discoverable. You turn Nearby Transfer on per device in **Settings → Nearby Transfer** or from the Nearby panel.
- **Same LAN only.** Devices discover each other with a UDP broadcast on port 47823, then connect directly. There is no cloud relay, no account and no internet step.
- **Mutual TLS with ephemeral certificates.** Each transfer uses a fresh TLS connection, verified by a six-digit pairing code shown on the devices. Confirm the code before accepting.
- **Works across platforms.** Windows to Linux, Linux to Windows, Windows to macOS, Linux to macOS and Linux to Linux all use the same open LAN protocol (implemented with rustls in Kestrel’s transfer crate). Windows, Linux and macOS builds of Kestrel can pair with each other.
- **You stay in control.** The receiver sees the sender and an item summary and chooses Accept or Decline, with an optional destination folder (Downloads by default) and an optional “Always allow this device.”
- **Visible jobs.** Sending, receiving, pausing and cancelling appear in the Job Center with progress. Cancelled or failed transfers clean up partial `.part` files.

## Step by step: send a folder
- **Install Kestrel on both machines.** On Windows 11 grab the [installer](https://kestrel.rajatmalik.dev/#download) (unsigned release candidate; verify the SHA-256 first). On Linux use an AppImage, `.deb` or `.rpm` from the release workflow, or [build from source](https://github.com/malikrajat/kestrel/blob/main/docs/release/build.md). On macOS 11+ build the universal `.app` + `.dmg` with `pnpm dist:mac` (Apple Silicon + Intel); local builds are unsigned unless Apple Developer signing/notarization is configured.
- **Put both devices on the same trusted network.** A home router or phone hotspot is typical. Guest Wi-Fi networks that isolate clients from each other will block discovery.
- **Enable Nearby Transfer on both devices.** Open Settings → Nearby Transfer (or the Nearby panel) and turn discoverability on. Nothing is discoverable until you do this.
- **Choose the file or folder and pick Share → Send via Nearby Transfer.** Kestrel looks for visible devices on the LAN.
- **Confirm the six-digit pairing code.** Check that the code shown during pairing matches on both screens before continuing. If you are receiving, review the sender and item summary and choose Accept.
- **Allow the firewall on private/local networks.** The first time, Windows Defender Firewall, the macOS firewall or your Linux firewall may ask. Allow Kestrel on private or local networks, and let UDP 47823 and TCP 47824 transfer through if prompted.
- **Watch or steer the job.** Progress, speed, pause, resume and cancel live in the Job Center. When it finishes, the files are in the destination folder you chose.

## What “encrypted, LAN-only” means
During Nearby Transfer, data moves directly between the two machines over TLS. The certificates are ephemeral and the pairing code ties the connection to the devices you confirmed, so another machine on the network cannot silently join the session. Because there is no relay, no cloud server ever sees the file names or contents. On the receiving side, “Always allow this device” is opt-in per device and can be forgotten in Settings.
That also sets the boundary: Nearby Transfer is for devices on the same local network, not for sending across the internet. It has no mobile app (there is no iOS or Android version), and it is not a replacement for a VPN or a managed file-sharing service when you need to cross untrusted networks.
**Prefer the OS route?** Kestrel also browses `smb://`, `sftp://`, `nfs://` and WebDAV paths through GVFS on Linux and maps SMB shares on Windows. If you already have Samba or OpenSSH configured, you can work with those remote folders directly inside Kestrel — Nearby Transfer is just the option that needs no server setup.

## Limits and troubleshooting
- **Interrupted transfers do not resume yet.** If the connection drops mid-transfer, Kestrel cleans up the partial `.part` files; start the send again rather than looking for a resume button.
- **Nothing appears in the device list?** Confirm both devices are on the same subnet, discoverability is enabled on the receiver, and client isolation is off. On Windows, check that the firewall network profile is Private, not Public.
- **Firewall prompt appeared?** Allow Kestrel on private networks. UDP 47823 is used for discovery; the direct TLS transfer uses its own connection. You can review and forget paired devices in Settings → Nearby Transfer.
- **Do not paste secrets into shared folders.** Nearby Transfer encrypts the transport, but the receiving person still gets the file. Send only what you mean to share.

### Keep reading
- [How to choose a private, offline file manager for Windows 11](https://kestrel.rajatmalik.dev/guides/private-file-manager-windows/)
- [Finder-style browsing on Windows 11: Columns, Quick Look, tags and Stacks](https://kestrel.rajatmalik.dev/guides/finder-style-file-manager-windows/)
- [Nearby Transfer on the home page](https://kestrel.rajatmalik.dev/#nearby) · [Common questions](https://kestrel.rajatmalik.dev/#faq)
**Send files across your desk, not across the internet.** Kestrel is free, MIT licensed and local by default on Windows 11, Linux and macOS 11+.
