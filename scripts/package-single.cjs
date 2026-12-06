const path = require('node:path');
const {packageElectron} = require('C:/work/project-resume/tools/package-electron.cjs');
packageElectron({root: path.resolve(__dirname, '..'), projectId: "PokerStrike"})
  .catch(error => {console.error(error); process.exitCode = 1;});
