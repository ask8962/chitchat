# ChitChat 💬

A modern, real-time web messaging application built with Next.js, Firebase, and Tailwind CSS (Vanilla CSS abstraction).

## Features
- **Real-time Messaging**: Instant message delivery using Firebase Firestore.
- **Media Attachments**: Support for image, video, and document uploads via Cloudinary.
- **Push Notifications**: Firebase Cloud Messaging (FCM) integration for offline delivery.
- **Presence & Last Seen**: Real-time online status and last active indicators.
- **Optimistic UI**: Immediate local updates without waiting for network latency.
- **Responsive Design**: Beautiful, mobile-first interface with smooth micro-animations.

## Tech Stack
- **Frontend**: Next.js (App Router), React, Tailwind CSS (via variables)
- **Backend/Database**: Firebase (Auth, Firestore, Cloud Messaging, Cloud Functions Gen 2)
- **Media Storage**: Cloudinary (Unsigned uploads)
- **State Management**: Zustand
- **Virtualization**: React Virtuoso

## Architecture Diagram
```mermaid
graph TD
    Client[Next.js Client] --> Auth[Firebase Auth]
    Client --> Firestore[Firestore Realtime Listeners]
    Client --> Cloudinary[Cloudinary API]
    Firestore --> Functions[Firebase Cloud Functions]
    Functions --> FCM[Firebase Cloud Messaging]
    FCM --> Client
```

## Folder Structure
```
chitchat/
├── src/
│   ├── app/           # Next.js App Router
│   ├── components/    # Reusable React components
│   ├── hooks/         # Custom React hooks
│   ├── lib/           # Utility functions and configurations
│   ├── repositories/  # Data access layer (Firebase/Cloudinary)
│   ├── store/         # Zustand global state
│   └── types/         # TypeScript definitions
├── functions/         # Firebase Cloud Functions (Gen 2)
└── public/            # Static assets and Service Workers
```

## Local Setup
1. Clone the repository: `git clone https://github.com/yourusername/chitchat.git`
2. Install dependencies: `npm install`
3. Copy the environment variables: `cp .env.example .env.local`
4. Run the development server: `npm run dev`

## Firebase Setup
1. Create a Firebase project in the Firebase Console.
2. Enable Authentication (Google Sign-In, Phone Auth).
3. Enable Firestore and update the Security Rules (see `firestore.rules`).
4. Enable Firebase Cloud Messaging and generate a VAPID key.

## Cloudinary Setup
1. Create a free Cloudinary account.
2. Create an **unsigned** upload preset.
3. Note your Cloud Name and Upload Preset for the environment variables.

## Environment Variables
See `.env.example` for the required environment variables.

## Deployment
1. Deploy the Next.js frontend to Vercel or your preferred hosting provider.
2. Deploy the Cloud Functions: `cd functions && npm run deploy`
3. Deploy Firestore rules: `firebase deploy --only firestore:rules`

## Screenshots
![Chat Interface Placeholder](/public/placeholder.png)

## Roadmap
- [ ] Group Chats
- [ ] Voice Notes
- [ ] Message Reactions
- [ ] End-to-End Encryption

## License
MIT License

## Author
Built with ❤️ by You.
