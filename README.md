# 🗒️ n8n Meeting Notes Agent

An AI-powered meeting notes assistant built with **n8n** workflow automation. It provides a React-based web interface where users can submit meeting transcripts or raw notes and receive structured, AI-generated summaries — including key decisions, action items, and follow-ups.

---

## ✨ Features

- 📋 **Structured Summaries** — Automatically formats raw meeting notes into organized, readable output
- ✅ **Action Item Extraction** — Identifies and lists tasks and owners from the meeting
- 🔗 **n8n Workflow Backend** — All AI processing is handled via an n8n webhook workflow
- ⚛️ **React Frontend** — Clean, component-based UI built with React.js
- 🖥️ **Node.js Server** — A minimal server bridges the client and the n8n workflow

---

## 🏗️ Project Structure

```
n8n-meetingNotes-agent/
├── client/          # React.js frontend
│   ├── src/
│   ├── public/
│   └── package.json
└── server/          # Node.js backend
    ├── server.js
    └── package.json
```

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v20+)
- A running [n8n](https://n8n.io/) instance (self-hosted or cloud)
- An n8n workflow configured with a **Webhook** trigger and an AI node (e.g. OpenAI)

### 1. Clone the repository

```bash
git clone https://github.com/ShroukMagdy3/n8n-meetingNotes-agent.git
cd n8n-meetingNotes-agent
```

### 2. Set up the server

```bash
cd server
npm install
```

Configure your n8n webhook URL (e.g. in a `.env` file or directly in `index.js`):

```env
N8N_WEBHOOK_URL=https://your-n8n-instance.com/webhook/your-webhook-id
PORT=3000
```

Start the server:

```bash
node index.js
```

### 3. Set up the React client

```bash
cd client
npm install
npm start
```

## ⚙️ n8n Workflow Setup

1. In your n8n instance, create a new workflow.
2. Add a **Webhook** node as the trigger — copy its URL for use in the server config.
3. Connect an **AI/LLM node** (e.g. OpenAI Chat Model) with a prompt instructing it to summarize meeting notes, extract action items, and list decisions.
4. Return the result via a **Respond to Webhook** node.
5. Activate the workflow.

---

## 🧠 How It Works

```
User submits notes (React UI)
        ↓
Node.js server receives request
        ↓
Server POSTs to n8n Webhook
        ↓
n8n processes with AI (OpenAI / LLM)
        ↓
Structured summary returned to server
        ↓
React UI displays the result
```

---

## 🛠️ Tech Stack

| Layer      | Technology              |
|------------|-------------------------|
| Frontend   | React.js                |
| Backend    | Node.js                 |
| Automation | n8n                     |
| AI         | OpenAI (via n8n node)   |

---


## 🙋‍♀️ Author

**Shrouk Magdy** — [@ShroukMagdy3](https://github.com/ShroukMagdy3)
