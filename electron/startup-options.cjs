const path = require('node:path');
function startupOptions(argv) {
  if (argv.includes('--user-data-dir')) throw new Error('Use --user-data-dir=<absolute path>');
  const raw = argv.find(arg => arg.startsWith('--user-data-dir='));
  const profile = raw?.slice('--user-data-dir='.length);
  if (raw !== undefined && (!profile || !path.isAbsolute(profile))) throw new Error('user-data-dir must be a nonempty absolute path');
  return {hidden: argv.includes('--start-hidden'), userData:profile ? path.resolve(profile) : null};
}
module.exports = { startupOptions };
