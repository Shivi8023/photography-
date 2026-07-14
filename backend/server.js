// const express = require('express');
// const mongoose = require('mongoose');
// const cors = require('cors');
// const http = require('http');
// const { Server } = require('socket.io');

// const app = express();
// const server = http.createServer(app);

// // 🔌 Socket.io Setup for Real-time Status Tracking Alerts
// const io = new Server(server, {
//   cors: { origin: "http://localhost:3000", methods: ["GET", "POST"] }
// });

// // Middleware
// app.use(cors());
// app.use(express.json());

// // Make io accessible to our routes
// app.set('socketio', io);

// // 📡 Connect to MongoDB (Cleaned options for modern Mongoose)
// mongoose.connect('mongodb://localhost:27017/weddingStudio')
// .then(() => console.log('🎯 MongoDB Connected Successfully inside Wedding Studio Hub!'))
// .catch(err => console.error('❌ MongoDB Connection Error:', err));

// // 🚀 Core Routing Injection
// app.use('/api/auth', require('./routes/authRoutes'));
// app.use('/api/studio', require('./routes/studioRoutes'));

// // Socket Server Live Monitoring
// io.on('connection', (socket) => {
//   console.log(`🔌 New Connection Established: ${socket.id}`);
  
//   socket.on('disconnect', () => {
//     console.log(`🔌 Connection Closed: ${socket.id}`);
//   });
// });

// // Start Master Server Engine
// const PORT = process.env.PORT || 5000;
// server.listen(PORT, () => {
//   console.log(`🚀 RK Studio Server Engine running on port ${PORT}`);
// });
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const path = require('path');
const fs = require('fs');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: "http://localhost:3000", methods: ["GET", "POST"] }
});

app.use(cors());
app.use(express.json());

// 📁 Create uploads folder if it doesn't exist
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)){
    fs.mkdirSync(uploadDir);
}

// 🌐 Make Uploads Folder Publicly Accessible
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.set('socketio', io);

// MongoDB Connection
mongoose.connect('mongodb://localhost:27017/weddingStudio')
.then(() => console.log('🎯 MongoDB Connected Successfully inside Wedding Studio Hub!'))
.catch(err => console.error('❌ MongoDB Connection Error:', err));

// Routes Mapping
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/studio', require('./routes/studioRoutes'));

io.on('connection', (socket) => {
  console.log(`🔌 Socket Live Connected: ${socket.id}`);
  socket.on('disconnect', () => console.log(`🔌 Socket Connection Closed`));
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server Engine running on port ${PORT}`);
});