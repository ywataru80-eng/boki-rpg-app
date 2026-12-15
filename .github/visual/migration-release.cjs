'use strict';
const assert=require('node:assert/strict');
const revision6=Object.freeze(['20261107-236','20261115-237','20261116-238','20261119-239','20261123-240','20261123-241','20261126-242','20261126-243','20261126-244','20261126-245','20261126-246','20261126-247','20261127-248','20261127-249','20261128-250','20261128-251','20261129-252','20261129-253','20261129-254','20261130-255','20261201-256','20261201-257','20261204-258','20261207-259','20261213-260','20261213-261','20261214-262','20261215-263']);
function expectedContentRevision(release){
  assert(release==='20261105-235'||revision6.includes(release),'unrecognized release in migration gate');
  return release==='20261105-235'?5:6;
}
module.exports={expectedContentRevision};
