const net=require("net")

async function run(){
  const port=3939
  const host="127.0.0.1"
  const sock=new net.Socket()

  sock.connect(port,host,async()=>{
    const {insertedId}=await insertOne(sock,{
      collection:"blocks",
      data:{body:"Hello World!"}
    })

    await updateOne(sock,{
      collection:"blocks",
      filter:{_id:insertedId},
      data:{body:"Goodbye World!"}
    })

    const note=await findOne(sock,{
      collection:"blocks",
      filter:{_id:insertedId}
    })

    console.log(note)

    await deleteOne(sock,{
      collection:"blocks",
      filter:{_id:insertedId}
    })
  })
}

function insertOne(sock,{collection,data}){
  return new Promise(res=>{
    sock.once("data",d=>res(JSON.parse(String(d))))
    sock.write(JSON.stringify({collection,insertOne:data}))
  })
}

function findOne(sock,{collection,filter}){
  return new Promise(res=>{
    sock.once("data",d=>res(JSON.parse(String(d))))
    sock.write(JSON.stringify({collection,findOne:{filter}}))
  })
}

function updateOne(sock,{collection,filter,data}){
  return new Promise(res=>{
    sock.once("data",()=>res())
    sock.write(JSON.stringify({collection,updateOne:{filter,data}}))
  })
}

function deleteOne(sock,{collection,filter}){
  return new Promise(res=>{
    sock.once("data",()=>res())
    sock.write(JSON.stringify({collection,deleteOne:{filter}}))
  })
}

run()
