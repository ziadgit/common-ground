import { readFileSync, writeFileSync } from "node:fs"
import { execFileSync } from "node:child_process"

// Export a deliberately small, reviewed subset of the two demo threads.
const flags = process.argv.slice(2)
const scope = process.env.VERCEL_TEAM
const jazz = flags.includes("--jazz")
const max = jazz ? 3 : 4
const input = flags.find(arg => !arg.startsWith("--"))
const id = process.env.BOARD_TASK
if (!input && (!id || !scope)) throw Error("Pass a saved Board CLI JSON response, or set VERCEL_TEAM and BOARD_TASK.")
const data = input ? readFileSync(input,"utf8") : execFileSync("vercel",["board","read",id,"--json","--scope",scope],{encoding:"utf8"})
const {message,replies} = JSON.parse(data)
if ((!input && message.id!==id)||message.channel!=="common-ground")throw Error("Unexpected Board task")
const items=[message,...replies].filter(m=>m.thread===message.thread&&Number(m.id.split("_").at(-1))<=max).map(m=>({date:m.createdAt,text:m.text,files:m.attachments.map(a=>a.name)}))
if(items.length!==max||!items.at(-1).files.includes(jazz?"proof.json":"droid.txt"))throw Error("Missing checked proof")
const snapshot = JSON.stringify({state:message.task.state,channel:message.channel,items},null,2)
if(flags.includes("--write"))writeFileSync(jazz?"app/jazz-board.json":"app/board.json",snapshot)
else console.log(snapshot)
