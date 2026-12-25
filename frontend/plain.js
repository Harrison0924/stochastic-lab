// Native MathML for offline installations without the KaTeX package.
const row=s=>'<mrow>'+Array.from(s).map(c=>{
  const tag=/[0-9]/.test(c)?'mn':/[A-Za-zθεμΣ]/.test(c)?'mi':'mo'
  return '<'+tag+'>'+c.replaceAll('&','&amp;').replaceAll('<','&lt;')+'</'+tag+'>'
}).join('')+'</mrow>'
export default e=>{
  const [left,right]=e.split('=')
  const [top,bottom]=right.replace('√(p(1-p)/N)','p(1-p)/N').split('/')
  const body=bottom?'<mfrac>'+row(top)+row(bottom)+'</mfrac>':row(right)
  return '<math display="block">'+row(left+'=')+(right.startsWith('√')?'<msqrt>'+body+'</msqrt>':body)+'</math>'
}
