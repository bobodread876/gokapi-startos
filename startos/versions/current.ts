import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '2.2.4:0',
  releaseNotes: {
    en_US:
      'First StartOS release with local file storage, HTTPS sharing and admin password setup in StartOS.',
    es_ES:
      'Primera versión para StartOS con almacenamiento local, enlaces HTTPS y configuración de la contraseña de administrador en StartOS.',
    de_DE:
      'Erste Version für StartOS mit lokalem Speicher, Freigaben über HTTPS und Einrichtung des Admin-Passworts in StartOS.',
    pl_PL:
      'Pierwsze wydanie dla StartOS z lokalnym zapisem plików, udostępnianiem przez HTTPS i ustawianiem hasła administratora w StartOS.',
    fr_FR:
      'Première version pour StartOS avec stockage local, partage par HTTPS et configuration du mot de passe administrateur dans StartOS.',
  },
  migrations: {
    up: async () => {},
    down: IMPOSSIBLE,
  },
})
