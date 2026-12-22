# Updating the upstream version

## Determining the upstream version

Use the latest stable release of [Forceu/Gokapi](https://github.com/Forceu/Gokapi/releases).
Compare the release tag and resolved commit with the source pin in
`build-inputs.json`. Confirm the embedded version in `cmd/gokapi/Main.go`.
The local Dockerfile uses scratch and has no registry image to update.

## Applying the bump

Refresh `commit` and the archive digest `source` in `build-inputs.json`.
Refresh the `modules` entries against the release's
`go.mod` and `go.sum`, retaining supported security fixes. Keep the WebAssembly endpoints disabled. This
local-storage package does not enable client-side encryption. Check the web
asset sources in browser.sources.json when the upstream assets change.

Rebase `service.patch` against the exact new source. Keep the credential
format readable for existing installations, preserve per-installation salts
and review each upstream call that writes or verifies passwords. Keep the
setup server and the Swagger bundle out of the build. Recheck the
upload script and its minified counterpart for browser password storage.
Record the SHA-256 of the rebased patch in `files["service.patch"]`. Update the footer source link to the matching
package release tag, using an underscore before the package revision.
Refresh `LICENSE` from upstream `LICENSE.md` and `icon.png` from
`internal/webserver/web/static/defaultFavicon.png` if either changed.

## Atoll release checks

Build each release from a clean checkout, including after changes to the
dependency lock, notices, web assets or patches. A local SDK build may
otherwise reuse an earlier archive. Check the manifest commit and compare
every file in each signed image with the reviewed build inputs. Scan both
architectures, the browser dependencies and the wrapper. Resolve all
known CVEs and unverified components before release. Re-test the installed
service, its permissions, restart and clean backup restore on both CPUs.
