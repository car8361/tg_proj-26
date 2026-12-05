import session from "express-session";

export default session({
	name: process.env.SESSION_NAME! ,
	secret: process.env.SESSION_SECRET!,
	resave: false,
	saveUninitialized: false,
	cookie: { httpOnly: true, sameSite: 'lax', secure: false, maxAge: 86400000}
});