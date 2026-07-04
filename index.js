import "dotenv/config";
import express from "express";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg"; // <-- Switch to Postgres adapter
import pg from "pg"; // <-- Switch to pg driver

const app = express();

// 1. Create a PostgreSQL connection pool
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

// 2. Wrap the pool with the Prisma PostgreSQL adapter
const adapter = new PrismaPg(pool);

// 3. Pass the new adapter into the Prisma Client
const prisma = new PrismaClient({ adapter });

app.use(express.json());

// --- YOUR ROUTES STAY EXACTLY THE SAME ---

//Get all users
app.get("/users", async (req, res) => {
  const users = await prisma.user.findMany();
  res.json(users);
});

//Get a user by id
app.get("/users/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const user = await prisma.user.findUnique({
      where: { id: parseInt(id) }
    });
    res.json(user);
  } catch (error) {
    res.status(500).send("User not found");
  }
});

//Create a new user
app.post("/users", async (req, res) => {
  const { name, email, age } = req.body;
  try {
    const user = await prisma.user.create({
      data: { name, email, age }
    });
    res.json(user);
  } catch (error) {
    res.status(500).send("Error creating user: Email already exists");
  }
});

//Update a user (full)
app.put("/users/:id", async (req, res) => {
  const { id } = req.params;
  const { name, email, age } = req.body;
  try {
    const user = await prisma.user.update({
      where: { id: parseInt(id) },
      data: { name, email, age }
    });
    res.json(user);
  } catch (error) {
    res.status(500).send(error.message);
  }
});

//Update a user (partial)
app.patch("/users/:id", async (req, res) => {
  const { id } = req.params;
  const { name, email, age } = req.body;
  try {
    const user = await prisma.user.update({
      where: { id: parseInt(id) },
      data: { name, email, age }
    });
    res.json(user);
  } catch (error) {
    res.status(500).send(error.message);
  }
});

//Delete a user
app.delete("/users/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const deleteduser = await prisma.user.delete({
      where: { id: parseInt(id) }
    });
    res.send(`User ${deleteduser.name} deleted successfully`);
  } catch (error) {
    res.status(500).send(error.message);
  }
});

app.listen(3000, () => {
  console.log("Server is running on port 3000");
});