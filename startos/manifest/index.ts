import { setupManifest } from '@start9labs/start-sdk'
import { long, short } from './i18n'

export const manifest = setupManifest({
  id: 'gokapi',
  title: 'Gokapi',
  license: 'AGPL-3.0-only',
  packageRepo: 'https://github.com/bobodread876/gokapi-startos',
  upstreamRepo: 'https://github.com/Forceu/Gokapi',
  marketingUrl: 'https://gokapi.readthedocs.io/en/stable/',
  donationUrl: null,
  description: { short, long },
  volumes: ['data', 'startos'],
  images: {
    gokapi: {
      source: { dockerBuild: {} },
      arch: ['x86_64', 'aarch64'],
    },
  },
})
