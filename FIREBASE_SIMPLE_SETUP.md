# Simple Firebase Setup for Contact Form

This guide will help you set up Firebase to receive messages from your portfolio website's contact form.

## Step 1: Create a Firebase Project

1. Go to the [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project" and follow the steps to create a new project
3. Give your project a name (e.g., "portfolio-contact")
4. Follow the prompts to set up your project

## Step 2: Set Up Firestore Database

1. In the Firebase Console, go to "Firestore Database"
2. Click "Create database"
3. Start in production mode
4. Choose a location close to your users

## Step 3: Set Up Email Notifications

1. In the Firebase Console, go to "Build" > "Authentication"
2. Click "Set up sign-in method"
3. Enable "Email/Password" authentication
4. Go to "Build" > "Firestore Database"
5. Click on "Rules" tab and replace with the content from your firestore.rules file

## Step 4: Add Firebase to Your Contact Form

1. In the Firebase Console, click on the web icon (</>) to add a web app
2. Register your app with a name (e.g., "portfolio-website")
3. Copy the Firebase configuration object
4. Replace the placeholder values in `src/components/Contact.jsx` with your actual Firebase configuration:

```javascript
// Firebase configuration - Replace with your own Firebase project config
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

## Step 5: Set Up Email Notifications in Firebase Console

1. In the Firebase Console, go to "Build" > "Functions"
2. Click "Get started" or "Upgrade plan" (you'll need Blaze plan for email notifications)
3. Once upgraded, go to the "Extensions" tab
4. Find and install the "Trigger Email" extension
5. Configure it with your Gmail address
6. Set it to trigger on new documents in the "messages" collection

## Step 6: Test Your Contact Form

1. Go to your website and submit a test message through the contact form
2. Check your Gmail inbox - you should receive an email notification with the message details
3. You can also check the Firebase Console to see the message stored in Firestore

That's it! Your contact form is now connected to Firebase and will send you email notifications when someone submits a message. 