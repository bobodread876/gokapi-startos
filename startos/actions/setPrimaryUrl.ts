import { sdk } from '../sdk'
import { i18n } from '../i18n'
import { store } from '../fileModels/store.json'

export const primaryUrl = sdk.setupPrimaryUrl({
  id: 'set-primary-url',
  hostId: 'web',
  interfaceId: 'ui',
  ssl: true,
  metadata: {
    name: i18n('Set Primary URL'),
    description: i18n(
      'Choose the HTTPS address for new links. Gokapi restarts if the address changes.',
    ),
    warning: null,
    allowedStatuses: 'any',
    group: null,
    visibility: 'enabled',
    access: 'user',
  },
  field: { name: i18n('HTTPS Address'), description: null },
  get: store.read((state) => state.primaryUrl),
  set: (effects, url) => store.merge(effects, { primaryUrl: url }),
})
