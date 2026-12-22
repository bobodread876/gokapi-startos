import { FileHelper, z } from '@start9labs/start-sdk'
import { sdk } from '../sdk'

// Read only. Gokapi owns the credential file and replaces it atomically.
const auth = FileHelper.json(
  { base: sdk.volumes.data, subpath: 'auth.json' },
  z.looseObject({
    Password: z
      .string()
      .regex(/^v1\$pbkdf2-sha256\$600000\$[a-zA-Z0-9]{32}\$[0-9a-f]{64}$/)
      .catch(''),
    SaltAdmin: z
      .string()
      .regex(/^[a-zA-Z0-9]{32}$/)
      .catch(''),
    SaltFiles: z
      .string()
      .regex(/^[a-zA-Z0-9]{32}$/)
      .catch(''),
  }),
)

export const configured = auth.read((state) =>
  Boolean(state.Password && state.SaltAdmin && state.SaltFiles),
)
