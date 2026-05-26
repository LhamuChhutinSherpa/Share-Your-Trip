# Database Setup Guide for Share My Trip

## MongoDB Installation & Configuration

### Windows Installation

#### Step 1: Download MongoDB Community Edition

1. Visit: https://www.mongodb.com/try/download/community
2. Select your Windows version (Windows Server 2016 and later or Windows 10)
3. Download the MSI installer

#### Step 2: Install MongoDB

1. Run the downloaded `.msi` file
2. Follow the installation wizard
3. In the configuration screen:
   - Check "Install MongoDB as a Service"
   - Set Data Directory: `C:\Program Files\MongoDB\Server\7.0\data`
   - Set Log Directory: `C:\Program Files\MongoDB\Server\7.0\log`
4. Complete the installation
5. MongoDB will start automatically as a Windows Service

#### Step 3: Verify Installation

Open PowerShell as Administrator and run:

```powershell
mongod --version
mongosh --version
```

You should see version information for both commands.

### Linux Installation (Ubuntu/Debian)

```bash
# Install MongoDB
sudo apt-get update
sudo apt-get install -y mongodb-org

# Start MongoDB service
sudo systemctl start mongod

# Enable MongoDB to start on boot
sudo systemctl enable mongod

# Verify installation
mongod --version
mongosh --version
```

### macOS Installation

Using Homebrew:

```bash
# Install MongoDB
brew tap mongodb/brew
brew install mongodb-community

# Start MongoDB service
brew services start mongodb-community

# Verify installation
mongod --version
mongosh --version
```

## Starting MongoDB Service

### Windows

MongoDB starts automatically as a Windows Service. To check its status:

```powershell
# Check service status
Get-Service MongoDB

# Start service manually if needed
Start-Service MongoDB

# Stop service
Stop-Service MongoDB

# Or using net commands
net start MongoDB
net stop MongoDB
```

### Linux

```bash
# Start MongoDB
sudo systemctl start mongod

# Stop MongoDB
sudo systemctl stop mongod

# Check status
sudo systemctl status mongod
```

### macOS

```bash
# Start MongoDB
brew services start mongodb-community

# Stop MongoDB
brew services stop mongodb-community

# Check status
brew services list
```

## Creating Database and Collections

### Using MongoDB Shell (mongosh)

#### 1. Connect to MongoDB

```powershell
mongosh
```

You should see:
```
test>
```

#### 2. Create Database

```javascript
// Switch to/create database
use share-my-trip

// You should see:
// switched to db share-my-trip
```

#### 3. Create Collections

```javascript
// Create users collection with validation
db.createCollection("users", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["name", "email", "password"],
      properties: {
        _id: { bsonType: "objectId" },
        name: { bsonType: "string" },
        email: { bsonType: "string" },
        password: { bsonType: "string" },
        profilePhoto: { bsonType: "string" },
        bio: { bsonType: "string" },
        createdAt: { bsonType: "date" }
      }
    }
  }
})

// Create trips collection
db.createCollection("trips", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["title", "description", "startDate", "endDate", "location", "userId"],
      properties: {
        _id: { bsonType: "objectId" },
        title: { bsonType: "string" },
        description: { bsonType: "string" },
        startDate: { bsonType: "date" },
        endDate: { bsonType: "date" },
        location: { bsonType: "string" },
        coverImage: { bsonType: "string" },
        userId: { bsonType: "objectId" },
        itinerary: {
          bsonType: "array",
          items: {
            bsonType: "object",
            properties: {
              day: { bsonType: "int" },
              title: { bsonType: "string" },
              description: { bsonType: "string" },
              activities: { bsonType: "array", items: { bsonType: "string" } }
            }
          }
        },
        isPublic: { bsonType: "bool" },
        likes: { bsonType: "int" },
        createdAt: { bsonType: "date" },
        updatedAt: { bsonType: "date" }
      }
    }
  }
})

// Create indexes
db.users.createIndex({ email: 1 }, { unique: true })
db.trips.createIndex({ userId: 1 })
db.trips.createIndex({ isPublic: 1 })
```

#### 4. Verify Collections

```javascript
// List all collections
show collections

// Check collection details
db.users.getCollectionInfos()
db.trips.getCollectionInfos()
```

#### 5. View Data

```javascript
// View all users
db.users.find()

// View all trips
db.trips.find()

// Pretty print
db.users.find().pretty()
```

## MongoDB Connection String

### Local Development

```
mongodb://localhost:27017/share-my-trip
```

### Atlas (Cloud MongoDB)

If using MongoDB Atlas:

1. Go to https://www.mongodb.com/cloud/atlas
2. Create a free account
3. Create a cluster
4. Get connection string: `mongodb+srv://username:password@cluster.mongodb.net/share-my-trip?retryWrites=true&w=majority`

## Environment Configuration

Update `.env` file in the server directory:

```
# For local MongoDB
MONGODB_URI=mongodb://localhost:27017/share-my-trip

# For MongoDB Atlas
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/share-my-trip

JWT_SECRET=your_jwt_secret_key_here
PORT=5000
NODE_ENV=development
```

## Database Backup and Restore

### Backup Database (Windows/PowerShell)

```powershell
# Backup to file
mongodump --db share-my-trip --out C:\Backups\share-my-trip-backup

# Backup single collection
mongodump --db share-my-trip --collection users --out C:\Backups\
```

### Restore Database

```powershell
# Restore from backup
mongorestore --db share-my-trip C:\Backups\share-my-trip-backup\share-my-trip
```

## Useful MongoDB Commands

```javascript
// Database operations
db // Show current database
show dbs // List all databases
use share-my-trip // Switch database
db.dropDatabase() // Delete database

// Collection operations
show collections // List collections
db.users.drop() // Delete collection
db.users.count() // Count documents
db.users.stats() // Collection statistics

// Document operations
db.users.find() // Find all documents
db.users.findOne() // Find first document
db.users.insertOne({ name: "John", email: "john@example.com" }) // Insert
db.users.updateOne({ _id: ObjectId("...") }, { $set: { name: "Jane" } }) // Update
db.users.deleteOne({ _id: ObjectId("...") }) // Delete

// Indexing
db.users.getIndexes() // List indexes
db.users.createIndex({ email: 1 }) // Create index
db.users.dropIndex("email_1") // Drop index

// Aggregation
db.trips.aggregate([
  { $group: { _id: "$userId", count: { $sum: 1 } } }
])
```

## Troubleshooting

### MongoDB Service Won't Start (Windows)

```powershell
# Check if port 27017 is in use
netstat -ano | findstr :27017

# If port is in use, find and kill the process
taskkill /PID <PID> /F

# Restart MongoDB service
Restart-Service MongoDB
```

### Connection Refused

1. Ensure MongoDB service is running
2. Check firewall settings
3. Verify port 27017 is open
4. Check connection string in `.env`

### Data Directory Issues

```powershell
# If data directory is corrupt, repair it
mongod --dbpath "C:\Program Files\MongoDB\Server\7.0\data" --repair
```

### High Memory Usage

```javascript
// Clear old data, optimize indexes
db.users.reIndex()
db.trips.reIndex()
```

## Performance Tips

1. **Create Indexes**: Already done for email and userId
2. **Connection Pooling**: Express handles this automatically
3. **Query Optimization**: Limit fields in select operations
4. **Archive Old Data**: Move old trips to archive collection

## Monitoring Database

```javascript
// Monitor current operations
db.currentOp()

// Kill long-running operations
db.killOp(opid)

// Check database stats
db.stats()

// Check collection size
db.users.stats()
```

## Security (Production)

1. Change default port
2. Enable authentication
3. Use strong passwords
4. Enable encryption
5. Use MongoDB Atlas for cloud databases

## Next Steps

1. Verify MongoDB is running
2. Create the database and collections as shown above
3. Update `.env` with MongoDB connection string
4. Start the backend server
5. Application will create data automatically when users register

For more information, visit: https://docs.mongodb.com/
