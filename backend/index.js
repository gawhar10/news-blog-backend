import express from 'express';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import cors from 'cors';

dotenv.config();
const app = express();
app.use(express.json());
app.use(cors({ origin: 'http://localhost:5173' }));
const PORT = process.env.PORT;

mongoose.connect(process.env.MONGO_URI).then(() => console.log('Connected to DB')).catch(error => console.log('could not connect to db: ', error));

const blogSchema = new mongoose.Schema({
  id: Number,
  heading: { type: String, required: true },
  keywords: { type: Array, required: true },
  text: { type: String, required: true },
  dateCreated: String,
  dateModified: String
});

const BLOG = mongoose.model('BLOG', blogSchema);

const idHandler = async () => {
  const prevBlog = await BLOG.findOne().sort({ id: -1 });
  return prevBlog ? prevBlog.id + 1 : 1;
};

const dateHandler = () => {
  const date = new Date();
  return date.toDateString();
};

// REST API
app.get("/api", (req, res) => {
  try {
    res.status(200).json({ success: 'API is running.' });
  } catch (error) {
    res.status(400).json({ error: error.message })
  }
});

app.get("/api/blogs", async (req, res) => {
  try {
    const blog = await BLOG.find();
    if (!blog) res.status(400).json({ "msg": "there is no blog sorry!" });
    res.status(200).json(blog);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get("/api/blog/:id", async (req, res) => {
  try {
    const blog = await BLOG.findOne({ id: parseInt(req.params.id) });
    if (!blog) return res.status(404).json({ "error": "There is no blog for that id sorry!" });
    res.status(200).json(blog);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.post("/api/blogs", async (req, res) => {
  try {
    const newBlog = new BLOG({
      id: await idHandler(),
      heading: req.body.heading,
      keywords: req.body.keywords,
      text: req.body.text,
      dateCreated: dateHandler(),
      dateModified: dateHandler(),
    });
    const saveNewBlog = await newBlog.save();
    res.status(201).json({ blog: saveNewBlog, msg: "Blog has been saved." });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.put("/api/blog/:id", async (req, res) => {
  try {
    const blog = await BLOG.findOneAndUpdate(
      { id: parseInt(req.params.id) },
      {
        heading: req.body.heading,
        keywords: req.body.keywords,
        text: req.body.text,
        dateModified: dateHandler()
      },
      { new: true, runValidators: true }
    );
    if (!blog) return res.status(404).json({ error: "Invalid ID or data!" });
    res.status(200).json({ blog: blog, msg: "Blog has been updated." });

  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.delete("/api/blog/:id", async (req, res) => {
  try {
    const blog = await BLOG.findOneAndDelete({ id: parseInt(req.params.id) });
    if (!blog) return res.status(404).json({ error: "Blog with requested id has not found!" });
    res.status(204).json({ blog: blog, msg: "This blog has been deleted!" });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.listen(PORT, () => console.log(`server is running at http://localhost:${PORT}/api`));