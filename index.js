

import express from 'express';
import { MongoClient, ObjectId } from 'mongodb';
import 'dotenv/config'
import cors from 'cors'


const app = express();
const PORT = process.env.PORT || 8000 ;

 app.use(cors({origin :[process.env.CLIENT_BASE_URL , "http://localhost:3000"], credentials : true}))
 app.use(express.json())

 console.log(process.env.CLIENT_BASE_URL , ' CLIENT URL ');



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


// joined e page . 
// Get joined events for a specific user (sorted by earliest event date first)
app.get('/joined-events', async (req, res) => {
  try {
    const { email } = req.query;

    if (!email) {
      return res.status(400).send({ message: 'User email is required' });
    }

    // যেসব ইভেন্টের volunteers অ্যারেতে এই ইউজারের ইমেইল আছে
    const query = { 'volunteers.email': email };

    // date: 1 মানে যে ইভেন্টের তারিখ আগে, সেটি আগে দেখাবে
    const joinedEvents = await socialEventCollection
      .find(query)
      .sort({ date: 1 })
      .toArray();

    // যদি ডাটাবেসে date স্ট্রিং ফরম্যাটে সেভ থাকে, তবে নিশ্চিতভাবে তারিখ অনুযায়ী সর্ট করার জন্য:
    joinedEvents.sort((a, b) => new Date(a.date) - new Date(b.date));

    res.send(joinedEvents);
  } catch (error) {
    console.error('Error fetching joined events:', error);
    res.status(500).send({ message: 'Failed to fetch joined events' });
  }
});

// 1. Get events created by a specific organizer/user
app.get('/my-events', async (req, res) => {
  try {
    const { email } = req.query;

    if (!email) {
      return res.status(400).send({ message: 'User email is required' });
    }

    // যেসব ইভেন্টের organizerEmail বর্তমান ইউজারের ইমেইলের সাথে মিলে
    const query = { organizerEmail: email };
    const myEvents = await socialEventCollection
      .find(query)
      .sort({ _id: -1 })
      .toArray();

    res.send(myEvents);
  } catch (error) {
    console.error('Error fetching user events:', error);
    res.status(500).send({ message: 'Failed to fetch events' });
  }
});

// 2. Update an existing event
app.patch('/socialEvent/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updatedData = req.body;

    // _id যেন accidentally overwrite না হয় তা নিশ্চিত করা
    const { _id, ...fieldsToUpdate } = updatedData;

    const filter = { _id: new ObjectId(id) };
    const updateDoc = {
      $set: {
        ...fieldsToUpdate,
        updatedAt: new Date().toISOString(),
      },
    };

    const result = await socialEventCollection.updateOne(filter, updateDoc);

    if (result.matchedCount === 0) {
      return res.status(404).send({ message: 'Event not found' });
    }

    const updatedEvent = await socialEventCollection.findOne(filter);
    res.send({
      message: 'Event updated successfully',
      event: updatedEvent,
    });
  } catch (error) {
    console.error('Error updating event:', error);
    res.status(500).send({ message: 'Failed to update event' });
  }
});

// 3. Delete an event
app.delete('/socialEvent/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const query = { _id: new ObjectId(id) };

    const result = await socialEventCollection.deleteOne(query);

    if (result.deletedCount === 0) {
      return res.status(404).send({ message: 'Event not found' });
    }

    res.send({ message: 'Event deleted successfully' });
  } catch (error) {
    console.error('Error deleting event:', error);
    res.status(500).send({ message: 'Failed to delete event' });
  }
});


// আজকের শুরু (লোকাল/সার্ভার টাইম অনুযায়ী YYYY-MM-DD স্ট্রিং বা Date)
const getTodayStr = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

app.get('/api/events/upcoming', async (req, res) => {
  try {
    const todayStr = getTodayStr();
    const todayStart = new Date(`${todayStr}T00:00:00.000Z`);

    // date ফিল্ড স্ট্রিং ("2026-12-05") বা Date অবজেক্ট—উভয় ক্ষেত্রেই কাজ করবে
    const query = {
      $or: [
        { date: { $gte: todayStr } },
        { date: { $gte: todayStart } },
      ],
    };

    const upcomingEvents = await socialEventCollection
      .find(query)
      .sort({ date: 1 }) 
      .limit(6)
      .toArray();

    res.status(200).json(upcomingEvents);
  } catch (error) {
    console.error('Upcoming events error:', error);
    res.status(500).json({ message: 'Failed to load upcoming events' });
  }
});

app.get('/api/events/upcoming-one', async (req, res) => {
  try {
    const todayStr = getTodayStr();
    const todayStart = new Date(`${todayStr}T00:00:00.000Z`);

    // date ফিল্ড স্ট্রিং ("2026-12-05") বা Date অবজেক্ট—উভয় ক্ষেত্রেই কাজ করবে
    const query = {
      $or: [
        { date: { $gte: todayStr } },
        { date: { $gte: todayStart } },
      ],
    };

    const upcomingEvents = await socialEventCollection
      .find(query)
      .sort({ date: 1 }) 
      .limit(1)
      .toArray();

    res.status(200).json(upcomingEvents);
  } catch (error) {
    console.error('Upcoming events error:', error);
    res.status(500).json({ message: 'Failed to load upcoming events' });
  }
});



app.listen(PORT, () => {
  console.log(`Social Development server is running  port on  ${PORT}`);
});


export default app 

