import { primaryUrl } from './actions/setPrimaryUrl'
import { configured } from './fileModels/auth.json'
import { i18n } from './i18n'
import { sdk } from './sdk'
import { binary, dataMount, uiPort } from './utils'

export const main = sdk.setupMain(async ({ effects }) => {
  if (!(await configured.const(effects))) {
    throw new Error(i18n('Set the admin password before starting Gokapi.'))
  }
  const url = await primaryUrl.bestUsable(effects).const()
  if (!url)
    throw new Error(i18n('Choose an HTTPS address your recipients can reach.'))
  const service = sdk.SubContainer.of(
    effects,
    { imageId: 'gokapi' },
    dataMount(),
    'gokapi',
  )
  return sdk.Daemons.of(effects)
    .addOneshot('prepare', {
      subcontainer: service,
      exec: { command: [binary, 'prepare'], user: 'root' },
      requires: [],
    })
    .addDaemon('gokapi', {
      subcontainer: service,
      exec: {
        command: [binary],
        env: {
          STARTOS_URL: url,
          GOKAPI_TRUSTED_PROXIES: await sdk.getOsIp(effects),
          GOKAPI_DISABLE_DOCKER_TRUSTED_PROXY: 'true',
          GOKAPI_DATA_DIR: '/data/files',
          TMPDIR: '/data/files',
          GOKAPI_LENGTH_ID: '32',
          GOKAPI_MIN_LENGTH_PASSWORD: '16',
          GOKAPI_MAX_FILESIZE: '4096',
          GOKAPI_MIN_FREE_SPACE: '1024',
          GOKAPI_MAX_SIZE_GUESTUPLOAD: '1024',
          GOKAPI_CHUNK_SIZE_MB: '16',
          GOKAPI_MAX_PARALLEL_UPLOADS: '2',
          GOKAPI_MAX_MEMORY_UPLOAD: '16',
        },
      },
      ready: {
        display: i18n('Gokapi Web Interface'),
        fn: () =>
          sdk.healthCheck.checkPortListening(effects, uiPort, {
            successMessage: i18n('Gokapi is listening for requests.'),
            errorMessage: i18n(
              'Gokapi is waiting for the web server to start.',
            ),
          }),
      },
      requires: ['prepare'],
    })
})
