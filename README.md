# JabLab

A training video analyzer for boxing, kickboxing, and Muay Thai, built with Node.js, Express, MongoDB, and MediaPipe. Upload a video of yourself training and JabLab tracks your body, counts your punches and kicks, checks your guard, and gives you a RingIQ score along with your top mistake to work on. It's like having a coach with you even when you're the only one in the gym.

![JabLab Landing Page](./screenshots/landingPage.png)

![JabLab Dashboard](./screenshots/dashboard.png)

![JabLab Analyzing Demo](./screenshots/analyzePage.png)

## Try it here!
[JabLab live site](https://jablab.onrender.com)

You can try it right on the landing page with one of the sample videos, no account needed. To look around the rest of the app, click **Try as Guest**.

## Features

- Analyze a sample video right on the landing page without signing up
- Guest login to explore the dashboard, history, and Weekly Training without making an account
- User signup and login with authentication
- Upload your own training video and watch a skeleton get drawn over your body as it's analyzed
- Counts every punch and kick, and checks if your guard stays up and your hands come back to it
- RingIQ score out of 100, plus your top mistake for the session
- Shows every mistake from a session, with how many times each one happened
- Add notes to a session while you watch the replay
- Dashboard with your total sessions, average RingIQ with a health bar, training streak, and most recent sessions
- Session history where you can edit your notes or delete a session
- Weekly Training with a new boxing or kickboxing plan every week, broken down round by round
- Log out when you're done

## How It Works

JabLab uses MediaPipe Pose Landmarker, a pre-trained machine learning model from Google. For every frame of the video, it finds 33 points on your body, like your shoulders, elbows, wrists, hips, knees, and ankles.

From there it's my own code. The analysis turns those points into angles and distances, and uses a state machine for each arm and leg so one punch or kick never counts twice. Everything is measured in angles and torso lengths instead of pixels, so it works whether you're close to the camera or far away.

RingIQ is two scores averaged together. One is the percentage of time your guard was up, and the other is the percentage of your punches that came back to guard within half a second. So it measures how much of your session your form was good, not just how many mistakes you made.

The video is analyzed in two passes. The first pass steps through the video and saves the points for each frame. The second pass draws the saved skeleton on a canvas over the video while it plays, so it stays in sync with your body.

## Privacy

Your video never leaves your device. All of the analysis runs right in your browser, and only your stats, like your punch count, kick count, and RingIQ, get saved to the database.

## Tech Stack

- HTML
- CSS
- JavaScript
- EJS
- Node.js
- Express.js
- MongoDB and Mongoose
- Passport.js
- MediaPipe Pose Landmarker

## Project Structure

```
.
├── config/
│   ├── database.js
│   └── passport.js
├── controllers/
│   └── sessionsController.js
├── models/
│   ├── Sessions.js
│   └── User.js
├── public/
│   ├── css/
│   │   └── style.css
│   ├── images/
│   ├── js/
│   │   ├── analyze.js
│   │   ├── main.js
│   │   ├── strikes.js
│   │   └── weeklyTraining.js
│   └── videos/
├── routes/
│   └── sessionRoutes.js
├── views/
│   ├── partials/
│   │   ├── analyzer.ejs
│   │   ├── footer.ejs
│   │   └── header.ejs
│   ├── analyze.ejs
│   ├── dashboard.ejs
│   ├── history.ejs
│   ├── login.ejs
│   ├── main.ejs
│   ├── signup.ejs
│   └── weeklyTraining.ejs
├── .env
├── .gitignore
├── app.js
├── package.json
├── server.js
└── README.md
```

## Getting Started

### Prerequisites

- Node.js and npm
- MongoDB instance or MongoDB Atlas connection string

### Installation

```
npm install
```

### Environment Variables

Create a `.env` file in the project root with these values.

```
WUMBOLOGY=mongodb+srv://<username>:<password>@<cluster>/<database>?retryWrites=true&w=majority
SESSION_SECRET=your-session-secret
```

Replace the placeholders with your own database connection details and a secret of your choosing.

### Run the app

```
npm start
```

The app runs on port `8080` by default.

## Usage

1. Open the app in Chrome.
2. Pick a sample video on the landing page, or click the video, to see JabLab in action.
3. Sign up for an account or log in. You can also click Try as Guest.
4. Go to Analyze and choose a video of your training session. For the best results, film yourself from the side or at an angle.
5. Watch the analysis, then check your punches, kicks, RingIQ, and top mistake. Add notes while it replays and hit Save.
6. Check your Dashboard for your average RingIQ and training streak.
7. Use Session History to edit your notes or delete a session.
8. Open Weekly Training, pick boxing or kickboxing, and follow today's routine.
9. Log out when you're finished.

## What's Next

- A progress chart of your RingIQ over time
- Using MediaPipe's 3D points so it works from any camera angle
- A leaderboard for RingIQ and training streaks