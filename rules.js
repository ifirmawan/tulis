const tulisRules = [
  [/\bi am agree\b/gi,'I agree','Agree sudah berupa kata kerja. Hilangkan am.'],
  [/\bi has\b/gi,'I have','Pasangan yang benar untuk I adalah have.'],
  [/\b(he|she|it) have\b/gi,'$1 has','Gunakan has untuk orang ketiga tunggal dalam simple present.'],
  [/\b(we|they|you) was\b/gi,'$1 were','Gunakan were untuk we, they, dan you.'],
  [/\b(discuss) about\b/gi,'$1','Discuss langsung diikuti objek tanpa about.'],
  [/\b(looking forward to) hear from\b/gi,'$1 hearing from','To di sini adalah preposisi, jadi gunakan bentuk -ing.'],
  [/\b(did(?:n’t|n\x27t| not)?) (went|sent|saw|had|came|made)\b/gi,
    (_,did,v)=>did+' '+({went:'go',sent:'send',saw:'see',had:'have',came:'come',made:'make'})[v.toLowerCase()],
    'Did sudah menandakan waktu lampau. Gunakan kata kerja bentuk dasar setelahnya.'],
  [/\b(can|could|will|would|should|must) (sends|goes|works|helps|provides|checks|updates)\b/gi,
    (_,modal,v)=>modal+' '+v.replace(/goes$/i,'go').replace(/s$/i,''),
    'Setelah kata kerja modal, gunakan bentuk dasar tanpa akhiran -s.'],
  [/\b(more) better\b/gi,word=>word[0]==='M'?'Better':'better','Better sudah berarti lebih baik. More tidak diperlukan.'],
  [/\bi\b/g,'I','Kata ganti I selalu memakai huruf kapital.'],
  ...Object.entries({recieve:'receive',teh:'the',tommorow:'tomorrow',tommorrow:'tomorrow',definately:'definitely',seperate:'separate',succesful:'successful',occured:'occurred',adress:'address',wierd:'weird',realy:'really',enviroment:'environment',mesage:'message',availabe:'available',plese:'please',thier:'their',untill:'until',becuase:'because',meetng:'meeting',updatd:'updated'}).map(([typo,word])=>[
    new RegExp('\\b'+typo+'\\b','gi'),
    original=>original[0]===original[0].toUpperCase()?word[0].toUpperCase()+word.slice(1):word,
    'Ejaan yang benar adalah “'+word+'”.'
  ])
]
function suggestions(text){
  const found=[]
  for(const [pattern,change,tip] of tulisRules){
    for(const match of text.matchAll(pattern)){
      const start=match.index, original=match[0], end=start+original.length
      if(found.some(item=>item.start<end && item.end>start)) continue
      found.push({start,end,original,fix:original.replace(pattern,change),tip})
      if(found.length===100) return found
    }
  }
  return found.sort((a,b)=>a.start-b.start)
}
function basic(text){
  const items=suggestions(text)
  for(const item of items.slice().reverse()) text=text.slice(0,item.start)+item.fix+text.slice(item.end)
  return [text,[...new Set(items.map(item=>item.tip))].join(' ')]
}
