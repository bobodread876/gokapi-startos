export const DEFAULT_LANG = 'en_US'

const dict = {
  'Gokapi Web Interface': 0,
  'Gokapi is listening for requests.': 1,
  'Gokapi is waiting for the web server to start.': 2,
  'Sign in to share files or manage download links.': 3,
  'Set Admin Password': 4,
  'Generate a new password for the admin account while Gokapi is stopped.': 5,
  'The next start replaces the admin password and revokes admin sessions and API keys. Existing share and file request links stay active.': 6,
  'Gokapi could not save the admin credentials.': 7,
  'Gokapi Login': 8,
  'Save this password now. Start Gokapi and sign in with these credentials.': 9,
  Username: 10,
  Password: 11,
  'Set the admin password before starting Gokapi.': 12,
  'Set Primary URL': 13,
  'Choose the HTTPS address for new links. Gokapi restarts if the address changes.': 14,
  'HTTPS Address': 15,
  'Choose an HTTPS address your recipients can reach.': 16,
} as const

export type I18nKey = keyof typeof dict
export type LangDict = Record<(typeof dict)[I18nKey], string>
export default dict
