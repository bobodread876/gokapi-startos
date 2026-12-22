<p align="center">
  <img src="icon.png" alt="Gokapi logo" width="21%">
</p>

# Gokapi on StartOS

> For behavior outside the differences below, see the upstream guides in
> the Documentation section of `instructions.md`.

[Gokapi](https://github.com/Forceu/Gokapi) shares files through expiring
links and accepts uploads through file requests. This package uses local
storage, built-in accounts and a StartOS action for administrator access.

## Table of Contents

Use the runtime sections to locate service state and the lifecycle sections
to diagnose access or restore problems.

- [Image and Container Runtime](#image-and-container-runtime)
- [Volume and Data Layout](#volume-and-data-layout)
- [File Models](#file-models)
- [Dependencies](#dependencies)
- [Network Access and Interfaces](#network-access-and-interfaces)
- [Installation and First-Run Flow](#installation-and-first-run-flow)
- [Actions](#actions)
- [Tasks](#tasks)
- [Health Checks](#health-checks)
- [Backups and Restore](#backups-and-restore)
- [Limitations and Differences](#limitations-and-differences)
- [Quick Reference for AI Consumers](#quick-reference-for-ai-consumers)

## Image and Container Runtime

The package builds a scratch image for x86_64 and aarch64. It contains the
static `/app/gokapi` binary with embedded browser assets and a minimal user
and group database. There is no shell.

The `gokapi` subcontainer runs the server as UID and GID 10001. The
`credentials` subcontainer exists only during password setup or reset.
Each runs a short root command first to set the owner and mode of the
volume root. It does not walk the uploaded files.

The [package source](https://github.com/bobodread876/gokapi-startos)
provides the source references and digests in `build-inputs.json`, the
changes to Gokapi in `service.patch` and the build recipe. Gokapi's page
footer links to the matching release source. The upstream license is in
`LICENSE`.

## Volume and Data Layout

The server mounts only the private `data` volume. The package keeps the
address choice on a separate volume.

| Volume | Path | Contents |
| --- | --- | --- |
| `data` | `/data/files/` | Uploads, partial chunks and temporary files |
| `data` | `/data/gokapi.sqlite` | SQLite database and adjacent journal files for account, session, key, share, request and counter state |
| `data` | `/data/auth.json` | Installation salts and the administrator password verifier |
| `data` | `/data/log.txt` | Private activity log |
| `startos` | `store.json` | Preferred link address, outside both subcontainers |

## File Models

Gokapi writes `auth.json` atomically in the password action. Each run
replaces the verifier and preserves both installation salts. The SDK reads
that file to detect setup. Startup applies its verifier to the SQLite
super-admin record before serving requests. Direct edits to that record
are overwritten. Missing, corrupt or unsupported credentials stop startup.
Recover a matching backup if the credential file is lost on an established
installation.

The address action merges the selected URL into `store.json`. A stored
choice persists until changed. The SDK resolves it against available
addresses on each start or address change, preferring the chosen host at
its current port, then a public HTTPS address or the local hostname.
Changing the file by hand can change the selected address.

The package supplies runtime limits, server URL and trusted proxy settings
at each launch. Login mode, storage layout and bind port are fixed in the
patched application. There is no editable upstream setup configuration.

## Dependencies

None. The server handles storage and account authentication locally.

## Network Access and Interfaces

The `ui` web interface serves the browser, API, download links and file
requests. StartOS terminates HTTPS and proxies HTTP to internal TCP port
53842. The server accepts requests only from the StartOS gateway with the
HTTPS forwarding header. Direct bridge requests and plaintext requests
receive no application content.

The server checks the browser origin, keeps Gokapi's login form token, and
uses Secure, HttpOnly, host-only cookies. Cookies can reach other services
on the same hostname even when their ports differ. Prefer a dedicated
hostname. The package omits filenames from generated links. The activity
log records events and numeric account IDs while omitting IP addresses,
user agents, filenames and share identifiers. The upload page remembers
expiry and download limits in browser storage and omits passwords.

## Installation and First-Run Flow

The listener stays closed until the first password has been generated.
The action sends it to Gokapi on standard input. The first server start
creates SQLite and its super-admin account, then starts the web server.
The upstream browser setup wizard is absent.

## Actions

The actions change private credentials or the address used to construct
links. Neither moves file content.

- **Set Admin Password** creates the first credential or replaces a lost
  one. Every run produces a different password and displays it once. It
  requires downtime and writes the verifier locally. At the next start
  Gokapi revokes the super-admin's web sessions and API keys before
  replacing the database verifier. Other accounts, download links and
  file requests keep their own access.
- **Set Primary URL** corrects links that point to an address recipients
  cannot reach. It saves one HTTPS URL. Repeating the same choice is
  safe. Changing the effective origin restarts the server and interrupts
  active transfers. Existing messages still contain the old URL.

## Tasks

Credential setup blocks startup. The address reminder can return after
a network change.

- **Critical** — Set Admin Password appears when `auth.json` is absent
  or lacks valid credential fields. A successful password action
  satisfies it.
- **Important** — Set Primary URL appears when the stored choice is
  absent or its hostname becomes unavailable. It clears when a usable
  address is saved or the selected host returns.

## Health Checks

The `gokapi` check watches for the listening TCP socket after a ten-second
startup grace period. If it stays down, check the private StartOS service
logs for a credential, volume ownership or SQLite error. Confirm an HTTPS
address is available. A listening socket alone cannot confirm browser
access. For a rejected request, check that the URL uses HTTPS and that
the request arrived through the StartOS proxy.

## Backups and Restore

StartOS copies the complete `data` and `startos` volumes while Gokapi is
stopped. No files are excluded. SQLite, the password verifiers, API keys,
sessions, download counts, request links, activity log and preferred
address all come from that snapshot. No external database or resync is
required.

A restore can bring back deleted content or credentials and restore
previous download allowances. Time limits still use the recorded expiry
time. Review reachable links, accounts and API keys before reopening access.
Check the primary address if the server or port changed.

## Limitations and Differences

The package fixes its login, storage and transfer settings.

1. Only local SQLite storage and internal accounts are supported.
   S3, Redis, external login providers, public registration, browser
   setup and custom templates are unavailable.
2. Files are stored without application-level encryption. A download
   password gates retrieval. The server uses PBKDF2-HMAC-SHA256 with
   separate installation and record salts for account and file
   passwords. Restore from this package's backups. Upstream password
   records and configuration files have a different format.
3. The per-file limit is 4 GiB. Single-request API uploads also count
   multipart overhead. Browser uploads use two parallel 16 MiB chunks
   at most per file, with a 16 MiB memory threshold and a 1 GiB free-space
   margin for chunk allocation. These settings do not impose a total
   storage quota. Non-admin file requests have a 1 GiB size limit.
4. The HTTPS address must be reachable by the recipient. This package
   does not arrange public exposure or deliver links.
5. API documentation links to a local OpenAPI document. The interactive
   Swagger interface is omitted.

---

## Quick Reference for AI Consumers

These names correspond to the package declarations and runtime paths.

```yaml
package_id: gokapi
image: gokapi
architectures: [x86_64, aarch64]
subcontainers: [gokapi, credentials]
volumes:
  data: /data
  startos: null
file_models:
  - /data/auth.json
  - startos/store.json
startos_managed_env_vars:
  - STARTOS_URL
  - GOKAPI_TRUSTED_PROXIES
  - GOKAPI_DISABLE_DOCKER_TRUSTED_PROXY
  - GOKAPI_DATA_DIR
  - TMPDIR
  - GOKAPI_LENGTH_ID
  - GOKAPI_MIN_LENGTH_PASSWORD
  - GOKAPI_MAX_FILESIZE
  - GOKAPI_MIN_FREE_SPACE
  - GOKAPI_MAX_SIZE_GUESTUPLOAD
  - GOKAPI_CHUNK_SIZE_MB
  - GOKAPI_MAX_PARALLEL_UPLOADS
  - GOKAPI_MAX_MEMORY_UPLOAD
dependencies: []
interfaces:
  ui: { type: ui, port: 53842 }
actions:
  - set-admin-password
  - set-primary-url
tasks:
  - { action: set-admin-password, severity: critical }
  - { action: set-primary-url, severity: important }
health_checks:
  - gokapi
```
