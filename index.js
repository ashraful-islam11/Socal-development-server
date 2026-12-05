

import express from 'express';
import { MongoClient, ObjectId } from 'mongodb';
import 'dotenv/config'
import cors from 'cors'


const app = express();
const PORT = process.env.PORT || 8000 ;

 app.use(cors({origin :[process.env.CLIENT_BASE_URL , "http://localhost:3000"], credentials : true}))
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


// Toggle Event Join / Leave
app.patch('/socialEvent/:id/join', async (req, res) => {
  try {
    const { id } = req.params;
    const { userId, name, email, image } = req.body;

    if (!ObjectId.isValid(id)) {
      return res.status(400).send({ message: 'Invalid event ID' });
    }

    if (!email) {
      return res.status(401).send({ message: 'User email is required' });
    }

    const filter = { _id: new ObjectId(id) };
    const event = await socialEventCollection.findOne(filter);

    if (!event) {
      return res.status(404).send({ message: 'Event not found' });
    }

    // অর্গানাইজার নিজের ইভেন্টে জয়েন করতে পারবে না
    if (event.organizerEmail === email) {
      return res.status(403).send({ message: 'Organizer cannot join their own event' });
    }

    const existingVolunteers = Array.isArray(event.volunteers) ? event.volunteers : [];
    const isAlreadyJoined = existingVolunteers.some((v) => v.email === email);

    let updatedVolunteers;
    let action;

    if (isAlreadyJoined) {
      // আগে জয়েন করা থাকলে রিমুভ (Leave) হবে
      updatedVolunteers = existingVolunteers.filter((v) => v.email !== email);
      action = 'left';
    } else {
      // জয়েন করা না থাকলে অ্যাড হবে
      const newVolunteer = {
        userId: userId || null,
        name: name || 'Volunteer',
        email,
        image: image || '',
        joinedAt: new Date().toISOString(),
      };
      updatedVolunteers = [...existingVolunteers, newVolunteer];
      action = 'joined';
    }

    await socialEventCollection.updateOne(filter, {
      $set: {
        volunteers: updatedVolunteers,
        volunteersCount: updatedVolunteers.length,
      },
    });

    res.send({
      success: true,
      action,
      volunteers: updatedVolunteers,
      volunteersCount: updatedVolunteers.length,
    });
  } catch (error) {
    console.error('Error toggling event join:', error);
    res.status(500).send({ message: 'Failed to update event participation' });
  }
});




app.listen(PORT, () => {
  console.log(`Social Development server is running  port on  ${PORT}`);
});


export default app 

