import { PrismaClient } from "../generated/prisma/client.ts";
import { PrismaPg } from "@prisma/adapter-pg";
import { configDotenv } from "dotenv";

configDotenv();

const adapter = new PrismaPg({
  connectionString: process.env.DIRECT_URL,
});


// This line creates a  new PrismaClient instance and config it with out db connections.
// have lazy initialisation
const prisma = new PrismaClient({
    adapter
});

// ensures a single instance of the prisma client in the application
export default prisma