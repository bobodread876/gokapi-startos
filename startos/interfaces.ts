import { primaryUrl } from './actions/setPrimaryUrl'
import { i18n } from './i18n'
import { sdk } from './sdk'
import { uiPort } from './utils'

export const setInterfaces = sdk.setupInterfaces(async ({ effects }) => {
  const preferredLauncherAddress = await primaryUrl.bestUsable(effects).const()
  const origin = await sdk.MultiHost.of(effects, 'web').bindPort(uiPort, {
    protocol: 'http',
    proxy: { addXForwardedHeaders: true },
  })
  const ui = sdk.createInterface(effects, {
    name: i18n('Gokapi Web Interface'),
    id: 'ui',
    description: i18n('Sign in to share files or manage download links.'),
    type: 'ui',
    masked: false,
    schemeOverride: null,
    username: null,
    path: '',
    query: {},
    preferredLauncherAddress,
  })
  return [await origin.export([ui])]
})
