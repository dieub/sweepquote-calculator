const bed=document.getElementById('bed'),answer=document.getElementById('answer')
bed.onsubmit=e=>e.preventDefault()
bed.oninput=()=>{
 const [l,w,d,b]=Array.from(bed.elements,x=>x.valueAsNumber)
 const ft=l*w*d/12, bags=Math.ceil(ft/b)
 answer.textContent=bed.checkValidity()?ft.toLocaleString('en-US',{maximumSignificantDigits:8})+' ft³  ·  '+(ft/27).toLocaleString('en-US',{maximumSignificantDigits:6})+' yd³  ·  '+bags+' '+(bags===1?'bag':'bags'):'Check the measurements and bag size.'
}
bed.oninput()
