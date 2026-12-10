import MongoStore from 'connect-mongo'

import express from 'express';

import sessionRoutes from './routes/sessionRoutes.js'

import Sessions from './models/Sessions.js'

import routines, {weeklyRoutines} from './public/js/weeklyTraining.js'

import session from 'express-session'

import passport from 'passport'

import flash from 'connect-flash'

import configurePassport from './config/passport.js'

import User from './models/User.js'

const app = express();

configurePassport(passport)

app.set('view engine', 'ejs');
app.set('views', './views');

app.use(express.urlencoded({extended: true}));
app.use(express.json());

app.use(express.static('public'));

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,                      
    saveUninitialized: false, 
    store: MongoStore.create({mongoUrl: process.env.WUMBOLOGY, collectionName: 'userSessions'}), 
    cookie: {maxAge: 1000 * 60 * 60 * 24 * 7}
}))

app.use(passport.initialize())
app.use(passport.session())

app.use(flash())

app.use('/sessions', isLoggedIn, sessionRoutes)

app.get('/', (req, res) => {
    res.render('main')
})

app.get('/login', (req, res) => {
    res.render('login', {message: req.flash('loginMessage')})
})

app.post('/login', passport.authenticate('local-login', {
    successRedirect: '/dashboard',
    failureRedirect: '/login',
    failureFlash: true
}))

app.get('/signup', (req, res) => {
    res.render('signup', {message: req.flash('signupMessage')})
})

app.post('/signup', passport.authenticate('local-signup', {
    successRedirect: '/login',
    failureRedirect: '/signup',
    failureFlash: true
}))

app.get('/logout', (req, res) => {
    req.logout(() => {
        res.redirect('/')
    })
})

app.get('/guest', async (req, res, next) => {
    try {
        let guest = await User.findOne({'local.email': 'guestUser@jablab.com'})

        if (!guest) {
            guest = new User()
            guest.local.email = 'guestUser@jablab.com'
            guest.local.password = guest.generateHash(crypto.randomUUID())
            await guest.save()
        }

        req.login(guest, (error) => {
            if (error) return next(error)
            res.redirect('/dashboard')
        })
    } catch (error) {
        console.log('Guest login has failed', error)
        next(error)
    }
})

app.get('/dashboard', isLoggedIn, async (req, res, next) => {

    try {
        const sessions = await Sessions.find({userId: req.user._id}).sort({date: -1})
        
        const recentSessions = sessions.slice(0, 3)
        const totalSessions = sessions.length

        const ringIQ = totalSessions ? Math.round(sessions.reduce((acc, session) => acc + session.ringIQ, 0) / totalSessions) : 0

        const daysTrained = new Set(sessions.map(session => session.date.toLocaleDateString('en-CA', {timeZone: 'America/New_York'})))
        const currentDay = new Date().toLocaleDateString('en-CA', {timeZone: 'America/New_York'})
        const days = new Date(currentDay)

        if (!daysTrained.has(days.toISOString().slice(0, 10))) { 
            days.setUTCDate(days.getUTCDate() - 1) 
        }

        let trainingStreak = 0
        while (daysTrained.has(days.toISOString().slice(0, 10))) {
            trainingStreak++
            days.setUTCDate(days.getUTCDate() - 1)
        }

        res.render('dashboard', {recentSessions, totalSessions, ringIQ, trainingStreak, user: req.user})
    } catch (error) {
        console.log('Failed to add to dashboard', error)
        next(error)
    }
})

app.get('/routines', isLoggedIn, (req, res) => {
    const trainingType = req.query.trainingType === 'boxing' ? 'boxing' : 'kickboxing'
    const weekly = 7 * 24 * 60 * 60 * 1000
    const weeklyNumber = Math.floor((Date.now() - Date.UTC(1970, 0, 5)) / weekly)
    const week = []

    for (let i = 0; i < weeklyRoutines.length; i++) {
        const plan = weeklyRoutines[i]

        if (plan.type === 'rest') {
            week.push({day: plan.day, type: plan.type, routine: null})
        } else {
            const options = routines.filter(routine => routine.type === plan.type && (routine.trainingType === trainingType || routine.trainingType === 'both'))
            const routine = options[(weeklyNumber * 2 + plan.slot) % options.length]
            week.push({day: plan.day, type: plan.type, routine})
        }
    }

    const today = new Date().toLocaleDateString('en-US', {weekday: 'long', timeZone: 'America/New_York'})
    res.render('weeklyTraining', {week, trainingType, today})
})

app.get('/analyze', isLoggedIn, (req, res, next) => {
    res.render('analyze')
})

app.get('/history', isLoggedIn, async (req, res, next) => {          
    
    try {                                                       
        const sessions = await Sessions.find({userId: req.user._id}).sort({date: -1}) 

        res.render('history', {sessions}) 
    } catch(error) {
        console.log('Failed to get data')
        next(error)
        
    }
})

function isLoggedIn(req, res, next) {
    if (req.isAuthenticated())
        return next();

    res.redirect('/');
}

export default app 