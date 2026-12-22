import { utils } from '@start9labs/start-sdk'
import { configured } from '../fileModels/auth.json'
import { i18n } from '../i18n'
import { sdk } from '../sdk'
import { binary, dataMount } from '../utils'

export const setAdminPassword = sdk.Action.withoutInput(
  'set-admin-password',
  async ({ effects }) => ({
    name: i18n('Set Admin Password'),
    description: i18n(
      'Generate a new password for the admin account while Gokapi is stopped.',
    ),
    warning: (await configured.const(effects))
      ? i18n(
          'The next start replaces the admin password and revokes admin sessions and API keys. Existing share and file request links stay active.',
        )
      : null,
    allowedStatuses: 'only-stopped',
    group: null,
    visibility: 'enabled',
    access: 'user',
  }),
  async ({ effects }) => {
    const password = utils.getDefaultString({ charset: 'a-z,A-Z,0-9', len: 32 })
    await sdk.SubContainer.withTemp(
      effects,
      { imageId: 'gokapi' },
      dataMount(),
      'credentials',
      async (service) => {
        await service.execFail([binary, 'prepare'], { user: 'root' })
        await service.execFail([binary, 'set-password'], { input: password })
      },
    )
    if (!(await configured.once())) {
      throw new Error(i18n('Gokapi could not save the admin credentials.'))
    }
    return {
      version: '1',
      title: i18n('Gokapi Login'),
      message: i18n(
        'Save this password now. Start Gokapi and sign in with these credentials.',
      ),
      result: {
        type: 'group',
        value: [
          {
            type: 'single',
            name: i18n('Username'),
            description: null,
            value: 'admin',
            masked: false,
            copyable: true,
            qr: false,
            launchable: false,
          },
          {
            type: 'single',
            name: i18n('Password'),
            description: null,
            value: password,
            masked: true,
            copyable: true,
            qr: false,
            launchable: false,
          },
        ],
      },
    }
  },
)
