import express from "express";
import cors from "cors";
import "dotenv/config";
import { MongoClient, ObjectId, ServerApiVersion } from "mongodb";

const app = express();

// port
const port = process.env.PORT || 3000;

//middleware
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send(`'smart-deals-server' is running...`);
});

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.rar7kk5.mongodb.net/?appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    await client.connect();

    // Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });

    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!",
    );

    const smartDealsDB = client.db("smart_deals_db");
    const productsCollection = smartDealsDB.collection("products");
    const bidsCollection = smartDealsDB.collection("bids");
    const usersCollection = smartDealsDB.collection("users");

    // products

    app.get("/products", async (req, res) => {
      const { email } = req.query;

      const query = {};

      if (email) {
        query.email = email;
      }

      // const sortFields = { price_min: 1 };
      // const projectedFields = { title: 1 };

      // const cursor = productsCollection
      //   .find(query)
      //   .sort(sortFields)
      //   .project(projectedFields);

      const cursor = productsCollection.find(query);

      const allProducts = await cursor.toArray();

      res.send(allProducts);
    });

    app.get("/recent-products", async (req, res) => {
      const sortedFields = { created_at: -1 };

      const cursor = productsCollection.find().sort(sortedFields).limit(6);

      const result = await cursor.toArray();

      res.send(result);
    });

    app.get("/products/:id", async (req, res) => {
      const { id } = req.params;

      const query = { _id: new ObjectId(id) };

      const result = await productsCollection.findOne(query);

      res.send(result);
    });

    app.post("/products", async (req, res) => {
      const newProduct = req.body;

      const result = await productsCollection.insertOne(newProduct);

      res.send(result);
    });

    app.patch("/products/:id", async (req, res) => {
      const { id } = req.params;
      const updatedInfo = req.body;

      const query = { _id: new ObjectId(id) };

      const update = {
        $set: updatedInfo,
      };

      const options = {};

      const result = await productsCollection.updateOne(query, update, options);

      res.send(result);
    });

    app.delete("/products/:id", async (req, res) => {
      const { id } = req.params;

      const query = { _id: new ObjectId(id) };

      const result = await productsCollection.deleteOne(query);

      res.send(result);
    });

    // bids

    app.get("/bids", async (req, res) => {
      const { email } = req.query;

      const query = {};

      if (email) {
        query.buyer_email = email;
      }

      const cursor = bidsCollection.find(query);

      const result = await cursor.toArray();

      res.send(result);
    });

    app.get("/bids/:productId", async (req, res) => {
      const { productId } = req.params;

      const query = { product: productId };
      const sortedFields = { bid_price: -1 };

      const cursor = bidsCollection.find(query).sort(sortedFields);

      const result = await cursor.toArray();

      res.send(result);
    });

    app.get("/bids/:id", async (req, res) => {
      const { id } = req.params;

      const query = { _id: new ObjectId(id) };

      const result = await bidsCollection.findOne(query);

      res.send(result);
    });

    app.post("/bids", async (req, res) => {
      const newBid = req.body;

      const result = await bidsCollection.insertOne(newBid);

      res.send(result);
    });

    app.delete("/bids/:id", async (req, res) => {
      const { id } = req.params;

      const query = { _id: new ObjectId(id) };

      const result = await bidsCollection.deleteOne(query);

      res.send(result);
    });

    // users
    app.get("/users", async (req, res) => {
      const query = {};

      const cursor = usersCollection.find(query);

      const result = await cursor.toArray();

      res.send(result);
    });

    app.post("/users", async (req, res) => {
      const newUser = req.body;

      const { email } = newUser;

      const query = { email };

      const existingUser = await usersCollection.findOne(query);

      if (existingUser) {
        res.send({ message: "User is already registered." });
        return;
      }

      const result = await usersCollection.insertOne(newUser);

      res.send(result);
    });
  } finally {
  }
}

run().catch(console.dir());
app.listen(port, () => console.log(`Listening at port: ${port}`));
