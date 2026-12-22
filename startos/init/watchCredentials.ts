import { setAdminPassword } from '../actions/setAdminPassword'
import { configured } from '../fileModels/auth.json'
import { i18n } from '../i18n'
import { sdk } from '../sdk'

export const watchCredentials = sdk.setupOnInit(async (effects) => {
  if (!(await configured.const(effects))) {
    await sdk.action.createOwnTask(effects, setAdminPassword, 'critical', {
      reason: i18n('Set the admin password before starting Gokapi.'),
    })
  }
})
