# Accounts

BackTube has accounts of its own. They have nothing to do with Google's, and BackTube never
signs in to YouTube.

## The first admin

Nobody can sign in until you create an admin account on the server. The command asks for a
password:

```sh
python -m helpers.accounts create-admin <username>
```

With Docker:

```sh
docker compose exec app python -m helpers.accounts create-admin <username>
```

`set-password` instead of `create-admin` changes the password of an account, for example a
forgotten one, and signs it out everywhere.

## Signing in

"Sign In" leads to `/login`, which every layout has in its own style. It works without
JavaScript. A session lasts for 90 days in the browser it was started in.

After 8 failed attempts for a username from one address, that address has to wait up to
15 minutes. There are higher limits for each address and for each username as well.
Passwords and session tokens are only stored as hashes.

Without HTTPS, passwords and session cookies can be read on the way. Put BackTube behind
an HTTPS proxy if it is reachable from the internet.

## Registration

By default, people need an invite code to register at `/backtube/register`, which the
layouts' "Create Account" leads to. Admins make the codes under "Invites" on the
dashboard. Each works once, and can have an expiry date, a note and a YouTube channel.
"Who can create an account" in the settings opens registration to everyone, or closes it.

Every account appears as a YouTube channel, and a channel can only have one account.
BackTube can't tell who owns a channel, so an admin does:

- An account from an invite **with** a channel gets that channel right away.
- Otherwise users choose their channel themselves, and an admin approves or rejects it
  under "Users". Until then they appear under their username, and can't comment.

Users see their channel and change their password at `/backtube/account`. Admin accounts
work without a channel, and don't need an approval for theirs.

## What accounts can do

Everything users do stays in BackTube's database. It is never sent to YouTube, and isn't
mixed with what BackTube stores of YouTube's pages.

- **History** (`/my_history`) has the videos they watched while signed in. It doesn't
  expire, and recommendations use it. What the browser watched before signing in isn't
  added. Turning off recommendations in that browser's settings also stops the history.
- **Ratings:** likes are listed under "Liked videos". YouTube's counts don't change.
- **Subscriptions** (`/my_subscriptions`) shows the latest videos of their channels. It is
  loaded from YouTube at most once an hour per channel. The guide on the 2012 home page
  lists the channels too, and opens their videos there.
- **Playlists** (`/my_playlists`): Watch Later, Favorites and their own. They play like
  YouTube's, but only their user can open them. Their IDs are `WL`, `FL`, `LL` (liked
  videos), or start with `BT`.
- **Comments** appear above YouTube's for everyone on the server, with a "BackTube" mark.
  Users can delete theirs, and admins all of them. Votes on comments aren't saved, and a
  reply is a comment that starts with the other user's name.

The 2012 layout has more pages of its own for this: Video Manager (`/my_videos` and the lists
above), account settings (`/account`), "Add Channels" (`/channels`) and registration. YouTube's
stylesheets for them are lost, so `static/site_assets/2012/creator.css` was written after
screenshots. The channels to add are those of the videos on the home page and in its
categories (`helpers/suggestions.py`).

The old mobile apps' sign-in isn't connected to these accounts.

`helpers/library.py` has the rules for all this, `helpers/store/library.py` the database, and
`pages/library.py` the pages and the requests. Where YouTube's own scripts can do it, they
do: 2010 to 2013 rate and add to playlists with them, 2012 and 2013 also subscribe, and every
layout posts comments with them. `static/site_assets/backtube/library.js` does the rest.
Every request needs the token from the page, which the scripts send as `session_token`.

## Admin dashboard

Admins have an "Admin" link on the BackTube pages, and "Admin Dashboard" in the menu with
their name. For everyone else, `/backtube/admin` doesn't exist.

- **Settings** has the options that apply to the whole server. They win over the
  [environment variables](configuration.md) and reach all workers within a few seconds.
  "Reset" goes back to the environment's value.
- **Users** can be disabled, which also signs them out, or given a new password. This is
  also where their channels are approved, changed and unlinked.
- **Invites** lists the invite codes, and who used them.
- **Cached videos** lists the videos on disk, and when they were last watched.
