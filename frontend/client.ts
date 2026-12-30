export async function api(path:string,data?:any){
 const r=await fetch('/api/v1/'+path,data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{})
 const v=await r.json().catch(()=>{throw Error('Server unavailable. Check your connection or sign in again.')})
 if(!r.ok)throw Error(v.error||v.detail||'Request failed')
 return v
}
