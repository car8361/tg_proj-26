<h1 style="text-align: center;">Project: Social media app</h1>

<p align="center">
  <img width="75%" src="img.png"/>
  <p align="center">Screenshot taken in week 7 of Terra</p>
</p>

<h2 style="text-align: center;">Setup</h2>
<h3>Frontend</h3>
<ol>
    <li>Navigate to <ins>/frontend/example.env</ins>, create <ins>/frontend/.env</ins> and fill in the values</li>
    <li>Create your nginx configuration file in <ins>/frontend/nginx.conf</ins></li>
    <li>Change the dockerfile to your own needs</li>
</ol>
<h3>Backend</h3>
<ol>
    <li>Navigate to <ins>/http-server/example.env</ins>, create <ins>frontend/.env</ins> and fill in the values</li>
    <li>Change the dockerfile to your own needs</li>
    <li>Configure the app to your own needs in <ins>/http-server/src/main.ts</ins></li>
</ol>
<h3>Database</h3>
<ol>
    <li>Navigate to <ins>/example.env</ins>, create <ins>/.env</ins> and fill in the values</li>
</ol>
<h3>Cloudflare worker</h3>
<ol>
    <li>Configure your wrangler.jsonc like example.wrangler.jsonc</li>
    <li>Bind the R2 bucket notification to go to the set queue</li>
    <li>Deploy with npx wrangler deploy</li>
</ol>


<h2 style="text-align: center;">How to use</h2>
<ol>
  <li>Navigate to /login</li>
  <li>Click Don't have an account?</li>
  <li>Register an account</li>
  <li>Click Already have an account?</li>
  <li>Login into your account</li>
  <li>You're in!</li>
</ol>

<h2 style="text-align: center;">Stack:</h2>
<ol>
<li>Frontend: react + tailwind css</li>
<li>Backend: nest js + prisma orm</li>
<li>Database: postgre sql</li>
</ol>

<h2 style="text-align: center;">Routes</h2>

**Frontend routes**:
- **/home** - homepage
- **/login** - login
- **/register** - register

**Frontend routes | Authentication required**
- **/chats**
- **/friends**
- **/settings**

**Backend routes (/api)**:
- **relations** - relationships: friends, blocks
- **chats** - chats, messages, adding people to chats..
- **auth** - login, register..
- These are documented with **Swagger** on the frontend


<h2 style="text-align: center;">Terra weeks</h2>

W10
- Finished (mostly) websocket features (though when making demo I realised I forgot for example group picture examples)
- Worked on more Storage and reworked some storage logic for the better
- Started working on chat file uploads (attachments)
- Alot of debugging

W9
- Continuing and adding websockets features
- Continuing the file features (uploading files to chat not done)
- Adding a hierarchy system (not many features though)
- Alot of debugging

W8
- Alerts update + fixation
- Better authentication logic, captcha
- Currently working on image uploads
- And more (checkout the devlogs)

W7
- More UI changes (like alerts)
- WebSockets fixed => real time chatting!
- Overall improvements (check out the devlogs + commits)

W6
- worked on the UI part (Not finished - will be done next week)
- learned new tailwind CSS attributes
- UI is now phone first! (Changed it to work on PC aswell)
- pretty nice UX (Personally before I would NOT use the site, now hones

W5
- Worked on the UI part (Not finished - will be done next week)
- Learned new tailwind CSS attributes
- UI is now phone first! (Changed it to work on PC aswell)
- Pretty nice UX (Personally before I would NOT use the site, now honestly I would)
- Would say it was pretty slow but I was remaking the entirity of the code of pages (doesn't look like much then)

W4
- You can DM now
- You can change your profile picture
- You can change or delete your messages
- slight UI changes (will have to be remade in the future)
- debugging and more

W3
- Reworked frontend UI
- Reworked some backend chat logic (sadly DMs will be next week)
- Started researching about presigned URLs (will have to rewrite slightly object service)
- Fixed bugs

WW2
- Fixed (if not most) all backend bigint parsing errors
- You can send messages from frontend
- Connected websockets (not all and not tested), though since you cannot add members to a chat right now it's not really testable
- Overall frontend and backend work, almost no changes in the db

- W1
- Code cleanups
- Debugging
- Better understanding of how to use React hooks
- Finding mismatches between app and backend logic
- Working e-mail 2FA
- Some working endpoints (more + sockets implemented will be in week 2)
- more

PW3:
- little to no frontend (plain home, header, footer, login, register)
- backend routes and some safety (but missing html sanitizing, etc.) - relations, chats, auth, a bit of other stuff
- NOTE: in this demo frontend and backend aren't connected
