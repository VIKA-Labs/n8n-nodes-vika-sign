const fs=require('node:fs'),path=require('node:path');
const destination=path.resolve(process.argv[2]||'prepared-workflows');
fs.mkdirSync(destination,{recursive:true});
for(const name of fs.readdirSync(path.join(__dirname,'../workflows')).filter(n=>n.endsWith('.json'))){
  const workflow=JSON.parse(fs.readFileSync(path.join(__dirname,'../workflows',name)));
  workflow.active=false;
  for(const node of workflow.nodes){if(node.type.startsWith('CUSTOM.vikaSign'))node.type=node.type.replace('CUSTOM.','n8n-nodes-vika-sign.');delete node.credentials;}
  fs.writeFileSync(path.join(destination,name),JSON.stringify(workflow,null,2)+'\n');
}
console.log(`Prepared inactive workflows in ${destination}`);
