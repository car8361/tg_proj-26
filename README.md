**Social media web app project**
![img.png](img.png)
**How to use**
1. /login
2. Click Don't have an account?
4. Register
5. Click Already have an account?
6. Login
7. Verify your e-mail address
8. You're in!

**- stack:**
  *frontend: react + tailwind css*
  *backend: nest js + prisma orm*
  *database: postgre sql*
  *setup with: docker compose + dockerfile + nginx*

**Frontend routes**:
- **/app** - reworked these routes into 1: - **/chats** **/dashboard** **/friends**
- **/home** - homepage
- **/login** - login
- **/register** - register

**Backend routes (prefix /api)**:
- **relations** - relationships: friends, blocks
- **chats** - chats, messages, adding people to chats..
- **auth** - login, register..

**LATEST Terra W7:**
- More UI changes (like alerts)
- WebSockets fixed => real time chatting!
- Overall improvements (check out the devlogs + commits)

Terra W6
- worked on the UI part (Not finished - will be done next week)
- learned new tailwind CSS attributes
- UI is now phone first! (Changed it to work on PC aswell)
- pretty nice UX (Personally before I would NOT use the site, now hones

LATEST Terra W5
- Worked on the UI part (Not finished - will be done next week)
- Learned new tailwind CSS attributes
- UI is now phone first! (Changed it to work on PC aswell)
- Pretty nice UX (Personally before I would NOT use the site, now honestly I would)
- Would say it was pretty slow but I was remaking the entirity of the code of pages (doesn't look like much then)

Terra W4
- You can DM now
- You can change your profile picture
- You can change or delete your messages
- slight UI changes (will have to be remade in the future)
- debugging and more

LATEST Terra week 3
- Reworked frontend UI
- Reworked some backend chat logic (sadly DMs will be next week)
- Started researching about presigned URLs (will have to rewrite slightly object service)
- Fixed bugs

Terra week 2
- Fixed (if not most) all backend bigint parsing errors
- You can send messages from frontend
- Connected websockets (not all and not tested), though since you cannot add members to a chat right now it's not really testable
- Overall frontend and backend work, almost no changes in the db

Terra week 1
- Code cleanups
- Debugging
- Better understanding of how to use React hooks
- Finding mismatches between app and backend logic
- Working e-mail 2FA
- Some working endpoints (more + sockets implemented will be in week 2)
- more

- Terra prep week 3:
- little to no frontend (plain home, header, footer, login, register)
- backend routes and some safety (but missing html sanitizing, etc.) - relations, chats, auth, a bit of other stuff
- NOTE: in this demo frontend and backend aren't connected
