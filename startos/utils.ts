import { sdk } from './sdk'

export const uiPort = 53842
export const binary = '/app/gokapi'
export const dataMount = () =>
  sdk.Mounts.of().mountVolume({
    volume: sdk.volumes.data,
    subpath: null,
    mountpoint: '/data',
    readonly: false,
  })
