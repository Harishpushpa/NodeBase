const net=require("net")
const fs=require("fs")

const collections={}
const HOST="127.0.0.1"
const PORT=3939
const DB_DIR="db"

if(!fs.existsSync(DB_DIR))fs.mkdirSync(DB_DIR)

const files=fs.readdirSync(DB_DIR)
for(const f of files){
  const name=f.split(".")[0]
  try{
    const content=fs.readFileSync(`${DB_DIR}/${f}`,"utf-8")
    if(content.trim())collections[name]=JSON.parse(content)
  }catch(e){}
}

const server=net.createServer()
server.listen(PORT,HOST,()=>console.log(`listening on ${HOST}:${PORT}`))

server.on("connection",sock=>{
  sock.on("data",raw=>{
    let d
    try{d=JSON.parse(raw)}catch(e){sock.write("bad json");return}
    const name=d.collection
    const col=getCol(name)
    let res="1"
    if(d.insertOne){
      const id=Date.now()
      col[id]={...d.insertOne,_id:id}
      save(name)
      res=JSON.stringify({insertedId:id})
    }else if(d.findOne){
      const f=d.findOne.filter
      res=JSON.stringify(col[f._id]||{})
    }else if(d.updateOne){
      const {filter,data}=d.updateOne
      if(col[filter._id]){
        col[filter._id]={...col[filter._id],...data}
        save(name)
        res="0"
      }
    }else if(d.deleteOne){
      const f=d.deleteOne.filter
      if(col[f._id]){
        delete col[f._id]
        save(name)
        res="0"
      }
    }
    sock.write(res)
  })
  sock.on("close",()=>{})
})

function getCol(name){
  if(!collections[name])collections[name]={}
  return collections[name]
}

function save(name){
  const path=`${DB_DIR}/${name}.json`
  try{fs.writeFileSync(path,JSON.stringify(getCol(name),null,2))}catch(e){}
}
