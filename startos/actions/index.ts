import { sdk } from '../sdk'
import { setAdminPassword } from './setAdminPassword'
import { primaryUrl } from './setPrimaryUrl'

export const actions = sdk.Actions.of()
  .addAction(setAdminPassword)
  .addAction(primaryUrl.action)
