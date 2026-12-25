export type Vec = [number, number]
export function measure([x,y]:Vec,[u,v]:Vec){
  const dot=x*u+y*v, a=Math.hypot(x,y), b=Math.hypot(u,v)
  const turn=Math.atan2(x*v-y*u,dot)
  return {dot,a,b,turn, angle:a*b ? Math.abs(turn)*180/Math.PI : null,
    geometric:a*b*Math.cos(turn),
    projection:b ? [u*dot/(b*b),v*dot/(b*b)] as Vec : null}
}

export const modes=['Sandbox','Zero product','Positive product','Negative product','Match target','Perpendicular']
export function challenge(mode:number,target:number,m:ReturnType<typeof measure>){
  const {dot,angle}=m
  const goal=[0,0,0,0,target,0][mode]
  const ok=mode===2 ? dot>1e-8 : mode===3 ? dot< -1e-8 :
    Math.abs(dot-goal)<1e-8 && (mode!==5 || angle!==null)
  const reason=angle===null ? 'A zero vector gives zero but has no direction or angle.' :
    mode===4 ? (ok ? 'The two component products sum to the target.' :
    'Change the sum by '+(target-dot)+' to reach '+target+'.') :
    dot===0 ? 'At 90°, cosine is zero, so the product vanishes.' :
    dot>0 ? 'Below 90°, the projection points along b, giving a positive product.' :
    'Above 90°, the projection points against b, giving a negative product.'
  return {ok,reason}
}
