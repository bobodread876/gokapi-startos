import { sdk } from '../sdk'
import { dependencies } from '../dependencies'
import { setInterfaces } from '../interfaces'
import { versionGraph } from '../versions'
import { actions } from '../actions'
import { primaryUrl } from '../actions/setPrimaryUrl'
import { restoreInit } from '../backups'
import { i18n } from '../i18n'
import { watchCredentials } from './watchCredentials'

export const init = sdk.setupInit(
  restoreInit,
  versionGraph,
  setInterfaces,
  actions,
  dependencies,
  watchCredentials,
  primaryUrl.setupTask('important', {
    reason: i18n('Choose an HTTPS address your recipients can reach.'),
  }),
)

export const uninit = sdk.setupUninit(versionGraph)
