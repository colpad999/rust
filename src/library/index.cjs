'use strict';
const path = require('node:path');
const fs = require('node:fs');
const ROOT = path.resolve(process.cwd(), 'lib');
const MODULES = Object.freeze({
  allmenu:'allmenu.js', autobackup:'autobackup.js', builder:'builder.js',
  color:'color.js', converter:'converter.js', db:'db.js', exif:'exif.js',
  function:'function.js', geometri:'geometri.js', groupsettings:'groupsettings.js',
  hdVidio:'hdVidio.js', hdimage:'hdimage.js', logger:'logger.js',
  myfunction:'myfunction.js', playrich:'playrich.js', sewainvoice:'sewainvoice.js',
  showroomWatcher:'showroomWatcher.js', turbo:'turbo.js', uploader:'uploader.js',
  welcomeCard:'welcomeCard.js', youtube:'youtube.js',
  system:'system', canvas:'canvas', scrape:'scrape'
});
function resolveModule(name) {
  const relative = MODULES[name];
  if (!relative) throw new Error('Unknown library module: ' + name);
  const target = path.resolve(ROOT, relative);
  if (!target.startsWith(ROOT + path.sep)) throw new Error('Invalid module path');
  if (!fs.existsSync(target)) throw new Error('Imported module is not present yet: ' + relative);
  return require(target);
}
module.exports = { resolveModule, listModules: () => Object.keys(MODULES) };
