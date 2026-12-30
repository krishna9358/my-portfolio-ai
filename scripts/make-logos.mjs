// Pulls the few brand marks we use out of simple-icons (CC0) into one small JSON file.
import * as si from 'simple-icons';
import { writeFileSync } from 'node:fs';
const want = { Python:'siPython', PyTorch:'siPytorch', 'C++':'siCplusplus', 'scikit-learn':'siScikitlearn', LangGraph:'siLanggraph', 'Hugging Face':'siHuggingface', NVIDIA:'siNvidia', Redis:'siRedis', TypeScript:'siTypescript', 'Next.js':'siNextdotjs', React:'siReact', 'Node.js':'siNodedotjs', Docker:'siDocker', PostgreSQL:'siPostgresql', MongoDB:'siMongodb', Qdrant:'siQdrant', Linux:'siLinux', Git:'siGit', GitHub:'siGithub', CMake:'siCmake' };
const out = {}; const missing = [];
for (const [name, key] of Object.entries(want)) si[key] ? (out[name] = { path: si[key].path, hex: '#' + si[key].hex }) : missing.push(name);
writeFileSync('content/logos.json', JSON.stringify(out, null, 1));
console.log(Object.keys(out).length, 'logos; no mark for', missing.join(', ') || 'none');
