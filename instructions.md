# Gokapi

## Documentation

- [Gokapi user guide](https://gokapi.readthedocs.io/en/stable/usage.html) ([source](https://github.com/Forceu/Gokapi/blob/master/docs/usage.rst)) — sharing files, collecting uploads and managing accounts

## Sign in for the first time

1. Run **Set Admin Password** in StartOS. Save the username and generated password in your password manager before closing the result.
2. Use **Set Primary URL** to choose an HTTPS address your recipients can reach. A local address usually works only on your own network. Prefer a hostname dedicated to Gokapi because browsers share cookies across ports on the same host.
3. Start Gokapi. Open **Gokapi Web Interface** and sign in with your saved credentials.

If you change the primary address later, wait for active transfers to finish first. Gokapi restarts when the address changes. Copy fresh links for recipients who cannot use the old address.

## Send a file

1. Under **Upload**, set **Limit Downloads** and **Expiry** before choosing a file. The first visit defaults to one download and 14 days. Check these settings before each upload because your browser remembers them.
2. For private files, enable **Password** and enter a unique password. Send it separately from the link. Gokapi does not save this password in your browser’s local storage. Anyone who can reach an unprotected link can download the file.
3. Drop a file into the upload area or click to choose one. Use **URL** in its row to copy the link.

Gokapi stores files locally and accepts up to 4 GiB per file. HTTPS protects the transfer. A download password controls access, but Gokapi stores the file itself without encryption. Encrypt sensitive files before uploading them.

## Collect files

In **File Requests**, use the plus button to create an upload link. Limit the file count, size and expiry. Give the link only to people you trust. They can upload without an account.

## Recover access

If you lose the admin password, stop Gokapi, run **Set Admin Password** again and save the result. Start Gokapi and sign in. Replace any API keys you created as the administrator. Existing download links and file requests remain active.

After a restore, use the password from the time of the backup. Check for files, links and API keys that you removed after that backup. Revoke any that should stay private.
