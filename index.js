

import express from 'express';
import { MongoClient, ObjectId } from 'mongodb';
import 'dotenv/config'
import cors from 'cors'


const app = express();
const PORT = process.env.PORT || 8000 ;

 app.use(cors({origin :process.env.CLIENT_BASE_URL, credentials : true}))
 app.use(express.json())



const client = new MongoClient(process.env.MONGODB_URI);

export async function connectToMongoDB() {
  try {
    await client.connect();
    console.log("You successfully connected to MongoDB!");
    return client;
  } catch (err) {
    console.dir(err);
  }
}

 const mongoClient = await connectToMongoDB()
 const db = mongoClient.db('social-development') ;
 const socialEventCollection = db.collection('social-event') ;

app.get('/', (req, res) => {
  res.send({message:'Social Development server is running!'});
});

app.get('/socialEvent',async (req, res)=> {
      const events =  await socialEventCollection.find().toArray()
      res.send(events)
})


app.post('/socialEvent', async (req, res)=> {
       const data = req.body ;
       const result = await socialEventCollection.insertOne(data);
       res.send(result)
})

// get socialEvent details 
app.get('/socialEvent/:id', async (req, res)=> {
     const id = req.params.id ;
     const query = {_id: new ObjectId(id)}
     const result = await socialEventCollection.findOne(query) 
     res.send(result)
})



app.listen(PORT, () => {
  console.log(`Social Development server is running  port on  ${PORT}`);
});


export default app 