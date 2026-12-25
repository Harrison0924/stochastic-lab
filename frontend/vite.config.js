import {existsSync} from 'node:fs'
export default {server:{host:'127.0.0.1',proxy:{'/api':'http://127.0.0.1:8000'}},resolve:{alias:{'lab-equation':existsSync('node_modules/katex')?'/math.js':'/plain.js'}}}
