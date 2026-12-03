import express from 'express';
import { MongoClient } from 'mongodb';
import 'dotenv/config'


const app = express();
const PORT = process.env.PORT || 8000 ;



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
  res.send('Social Development server is running!');
});

app.get('/socialEvent',async (req, res)=> {
      const events =  await socialEventCollection.find().toArray()
      res.send(events)
})





app.listen(PORT, () => {
  console.log(`Social Development server is running  port on  ${PORT}`);
});