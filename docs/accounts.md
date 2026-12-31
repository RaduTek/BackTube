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

## Admin dashboard

Admins have an "Admin" link on the BackTube pages, and "Admin Dashboard" in the menu with
their name. For everyone else, `/backtube/admin` doesn't exist.

- **Settings** has the options that apply to the whole server. They win over the
  [environment variables](configuration.md) and reach all workers within a few seconds.
  "Reset" goes back to the environment's value.
- **Users** can be disabled, which also signs them out, or given a new password.
- **Cached videos** lists the videos on disk, and when they were last watched.
