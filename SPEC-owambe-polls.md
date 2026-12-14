# SPEC: Owambe Polls

**Client brief:** "I'm organising our end-of-year owambe. Every year we argue about the same things: whose jollof is best, which songs the DJ should play, what colour to wear. This year I want to settle it with live polls. I log in on my laptop, make a poll with a question and a few options, and put it on the big screen with a QR code. Guests scan it with their phones and vote straight away, without signing up. While they vote, the bars on the big screen move on their own, no refreshing. Everyone gets one vote. When I close the poll, nobody can vote any more, even if they still have the page open. Other hosts can use the app too, but nobody can change or close my polls. My cousin is building a WhatsApp bot, so give him a link that returns a poll's results as data. Send me the link."

**Built:** Saturday 12 December, 12pm–2pm, in your group repo. **Delivered:** a public link, tested live at 1:40 with the whole class voting from their phones.

## Done means (the client's acceptance criteria)

- [ ] 1. I can sign up and log in as a host. With a wrong password I'm told "Wrong email or password". Logged out, the dashboard sends me to the login page.
- [ ] 2. I can make a poll with a question and 2 to 6 options. A blank question, fewer than 2 options, more than 6, or two options that are the same is not saved, and I'm told why.
- [ ] 3. My dashboard lists only my polls, newest first, each with its share link and whether it's open or closed.
- [ ] 4. A guest opens the share link on a phone, without logging in, sees the question and big buttons, and votes with one tap. A link with a code that doesn't exist shows "not found".
- [ ] 5. After voting, the guest sees the results: a bar, the number of votes and the percentage for each option. Voting again from the same phone is refused with "You've already voted on this poll."
- [ ] 6. The Present screen shows the question, a QR code of the share link, the total votes and the bars, and the bars move on their own when someone votes.
- [ ] 7. When I close a poll, every new vote is refused with "This poll is closed", even from a page that was already open. I can reopen it. Another host can't close or change my polls.
- [ ] 8. The rules are enforced by the database itself: row-level security is on for polls, options and votes, and "one vote per poll" and "no votes on a closed poll" are database rules, not just website checks.
- [ ] 9. (If time) /api/polls/(code) on the live link returns the question, whether it's open, the total and each option's votes, as JSON.

## What the client told us

| Question | Answer |
| --- | --- |
| Do guests need an account to vote? | No. Scan, tap, done. Only hosts log in. |
| One vote per person, really? | One vote per phone (per browser) is fine for a party. A real election would need proper logins. |
| Can a guest change their vote? | Not this year. |
| Can guests see the results? | Yes, right after they vote. |
| How many options? | At least 2, at most 6. |
| Can I edit a poll after people start voting? | No. Close it and make a new one. |
| Delete a poll? | Nice to have, not needed today. |
| Should the results show names? | No. Votes are anonymous. |

## How we'll build it

- **This SPEC** is saved at the top of the group repo as `SPEC-owambe-polls.md`, next to the other SPECs.
- **Next.js** app in a folder called `owambe-polls` in the group repo, styled with **Tailwind**. Pages: Home (`/`), Login (`/login`), Dashboard (`/dashboard`), Vote (`/p/[code]`) and Present (`/p/[code]/present`).
- **Supabase:** use your group's existing `library-group-N` project. The three new tables go next to the library and notes tables. Hosts log in with the project's **Supabase Auth**, as in Secure Notes. **Confirm email** stays off.
- **Two settings in `.env.local`** (and in Vercel): `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, the same values as Secure Notes. The database password (`DATABASE_URL`) is **not** used: it skips row-level security.
- **Reuse Secure Notes:** copy `lib/supabase/server.ts`, `proxy.ts` and `app/login/` from your `secure-notes` folder. Change `proxy.ts` so only `/dashboard` needs a login; every other page is public.
- **Plain SQL for the database:** the three tables, their indexes, the `poll_results` view, row-level security and the policies are in `db/schema.sql`, committed to Git and run once in the **SQL Editor**.
- **The database fills in** `owner_id` (`default auth.uid()`) and each poll's 6-character `code`. The app never sends them.
- **One vote per browser:** the vote action gives each browser a random `voter_id` in a cookie. The database has `unique (poll_id, voter_id)`, so a second vote is refused even if the website forgets to check.
- **Closed means closed:** the insert policy on `votes` only allows a vote while the poll's `is_open` is true.
- **Live results:** Supabase **Realtime** sends each new vote to browsers watching that poll. `lib/supabase/client.ts` makes the browser client. The results also re-read every 5 seconds as a backup.
- **QR code:** the `qrcode.react` package draws the share link as a QR code on the Present screen.
- **Server actions** check every input before it goes to Supabase: never trust input.

## The tables

| Table | Columns | Rules |
| --- | --- | --- |
| polls | id, owner_id, code, question, is_open, created_at | owner_id is filled in by the database and points at auth.users; code is unique and filled in by the database; question 1–120 characters, not blank |
| options | id, poll_id, label, position | poll_id must be a real poll; label 1–60 characters, not blank |
| votes | id, poll_id, option_id, voter_id, created_at | the option must belong to the same poll; one vote per voter_id per poll |

**View:** `poll_results` gives each option's vote count, using a left join and `count(v.id)` so an option with no votes shows 0.

**Indexes:** polls `(owner_id, created_at desc)` for the dashboard; options `(poll_id)`; votes `(option_id)` for counting. The unique `(poll_id, voter_id)` also indexes votes by poll.

**Row-level security:** on for all three tables.

| Table | Anyone (anon and logged in) | Logged-in host |
| --- | --- | --- |
| polls | can read | can create (as themselves), change and delete **their own** |
| options | can read | can add options to **their own** polls |
| votes | can read; can vote **only while the poll is open** | same |

Deleting a poll deletes its options and votes.

## Features to build (in this order)

| # | Feature | Done when | Driver |
| --- | --- | --- | --- |
| 1 | The tables, locked down | `db/schema.sql` is in Git; **Table Editor** shows polls, options and votes; **Authentication → Policies** shows RLS enabled on all three | Captain |
| 2 | Host login and the home page | Copied login works; `/dashboard` sends a logged-out visitor to `/login`; `/` is a bold home page with "Start a poll" | Captain |
| 3 | Make a poll | A new poll appears on the dashboard with its share link; bad input shows a message | Captain |
| 4 | Vote | A guest votes from a phone; a second vote is refused; results show after voting; a bad code shows "not found" | Captain |
| 5 | Live results and Present | The Present screen shows a QR code, and its bars move when a phone votes, without refreshing | Captain |
| 6 | Close and reopen | A closed poll refuses votes, even from a page already open; reopening allows them again | Captain |
| 7 | Results API (if time) | `/api/polls/(code)` returns the results as JSON | Captain |
| 8 | Live | Both settings in Vercel; the client test passes on the live link | Captain |

The captain drives every feature, sharing their screen. The group reads the code, suggests the next step, and tests each feature from their own phones before the captain merges its pull request. At 1:25, add the two settings to Vercel. At 1:30, stop adding features and deploy with `npx vercel --prod`.

## The client test (Saturday, 1:40, on the live link)

1. Open the live link, logged out. (The home page.) Click "Start a poll". (The login page.)
2. Log in as host1@test.com with a wrong password. ("Wrong email or password.") Then sign up as host1@test.com (or host1b@test.com if it's taken). (The dashboard, with no polls.)
3. Make a poll with a question and only one option. (A message, not a saved poll.)
4. Make "Whose jollof wins?" with Nigerian, Ghanaian and Mama Put. (It appears at the top of the dashboard, Open, with its share link.)
5. Click Present. (The question, a QR code, 0 votes, three empty bars.) Share the screen.
6. The whole class scans the QR code or opens the link and votes. (The bars move on the shared screen without refreshing; the total goes up.)
7. One person votes again from the same phone. ("You've already voted on this poll.")
8. Close the poll on the dashboard. Someone who hasn't voted yet taps an option on a page they already had open. ("This poll is closed.")
9. Change the code in the link to zzzzzz. ("Not found".)
10. In a private window, sign up as host2@test.com. (host1's poll is not on host2's dashboard.)
11. (If built) Open /api/polls/(code). (JSON with the three options and their votes.)

Then show **Authentication → Policies**: RLS enabled on polls, options and votes.

## Not in scope today

Changing a vote, editing a poll after it's made, deleting polls, guest accounts, stopping someone who clears their cookies from voting again, images in options.
