<<<<<<< HEAD
# AI-powered Industrial Knowledge Intelligence Platform (IKIP)

IKIP is a full-stack, enterprise-ready web application designed for plant managers, operators, and safety officers to securely upload, search, and perform Retrieval-Augmented Generation (RAG) queries across complex industrial documentation.

## Features

- **Document Indexer**: Supports uploading PDF manuals, Word documents (DOCX), Excel datasheets (XLS/XLSX), and plain text logs (TXT).
- **Automated AI Tagging**: Integrates Google Gemini API to parse documents upon upload and automatically extract categories, summary data, equipment references, safety warnings, and maintenance guidelines.
- **RAG Chatbot**: Chat interface supporting context-constrained question answering with inline document citations linking to original text.
- **Vibrant Analytics Dashboard**: Renders real-time document counts, category charts, safety alerts, and an interactive grid to search identified plant equipment.
- **Semantic search**: Direct vector similarity matching across document passages.
- **Hybrid Vector Fallback**: Automatically connects to a ChromaDB service if online, but falls back seamlessly to a local mongoose cosine-similarity query on embeddings stored in MongoDB if ChromaDB is down.

---

## Folder Directory Structure

```
/
├── backend/                  # Node.js + Express API
│   ├── config/               # Database and Gemini client configs
│   ├── controllers/          # Business logic handlers (Auth, Chat, Docs, Dashboard)
│   ├── middleware/           # JWT and Multer file upload gates
│   ├── models/               # MongoDB Mongoose schemas
│   ├── routes/               # Express endpoints
│   ├── utils/                # PDF/Word/Excel parsers and Vector query helpers
│   ├── .env                  # Port, Database connection details, and API Keys
│   └── server.js             # Server entry point
│
└── frontend/                 # React + Tailwind + Vite Web App
    ├── src/
    │   ├── components/       # Shared UI modules (Sidebar, Navbar, ChatBubble, cards)
    │   ├── context/          # Auth contextual state management
    │   ├── pages/            # View pages (Login, Register, Dashboard, Documents, Chat, Search)
    │   ├── App.jsx           # Routing canvas
    │   └── index.css         # Styling directives and glassmorphic variables
    ├── tailwind.config.js    # Tailwind color tokens and font declarations
    └── vite.config.js        # Vite config with dev proxy targets
```

---

## Installation & Setup

Ensure you have [Node.js (v18+)](https://nodejs.org/) and a running [MongoDB](https://www.mongodb.com/) instance (either local or MongoDB Atlas connection).

### 1. Environment Configurations

Create a `.env` file in the `backend/` directory (a template is available in `backend/.env`):

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/ikip
GEMINI_API_KEY=YOUR_ACTUAL_GEMINI_API_KEY
JWT_SECRET=your_jwt_signing_key_here
CHROMA_URL=http://localhost:8000
```

### 2. Install Dependencies

In the project root, install packages for both services:

```bash
# Install backend dependencies
cd backend
npm install --legacy-peer-deps

# Install frontend dependencies
cd ../frontend
npm install
```

---

## Running the Platform

### Running ChromaDB (Optional)
If you wish to use ChromaDB as the primary vector store, you can install it via Python:
```bash
pip install chromadb
chroma run --host localhost --port 8000
```
*Note: If ChromaDB is not running, the application will automatically calculate embedding cosine-similarities using Mongoose and JS, meaning the chatbot RAG features will work out of the box regardless.*

### Starting Backend Server
From the `backend/` directory:
```bash
# Starts the server on port 5000
npm start
```

### Starting Frontend Server
From the `frontend/` directory:
```bash
# Starts Vite dev server on port 3000
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your web browser.

---

## Verification & Usage Flow

1. **Authentication**: Navigate to the Register page, create an account, and sign in.
2. **Library Ingestion**: Open the **Documents** tab, drag and drop an industrial manual (e.g., a boiler operations guide or turbine manual), assign a title, and click **Index Document**. Inspect the step indicators as it uploads, parses text, extracts metadata via Gemini, and indexes embeddings.
3. **Analytics Dashboard**: Visit the **Dashboard** page. The total document count, extracted equipment list (e.g. Pump, Boiler, Valve), maintenance activities, safety protocols, and recent activity will populate. Use the search bar to query equipment tags.
4. **Interactive Chat**: Open the **AI Chatbot** page. Ask a specific question about your uploaded manual (e.g. *"What are the shutdown steps for Boiler B-201?"*). Review the markdown answer and click on the inline citation badges (e.g. `[Source #1]`) to review the original manual passage inside the inspection sidebar.
5. **Knowledge Search**: Select **Knowledge Search** to execute semantic passage queries across the vector space.
=======
# Plantgpt
>>>>>>> 7e568d17fcdd70def5e5aac1738a350b94d02a34
