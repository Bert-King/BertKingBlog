// VuePress 1 uses webpack 4, which requires the legacy provider on OpenSSL 3.
const { spawnSync } = require('child_process')
const path = require('path')
const flags =
  Number(process.versions.openssl.split('.')[0]) >= 3 ? ['--openssl-legacy-provider'] : []
const result = spawnSync(
  process.execPath,
  [
    ...flags,
    require.resolve('vuepress/cli.js'),
    ...process.argv.slice(2),
    '--temp',
    path.resolve(__dirname, '../.vuepress-temp'),
  ],
  { stdio: 'inherit', env: process.env }
)
if (result.error) console.error(result.error.message)
process.exit(result.status === null ? 1 : result.status)
