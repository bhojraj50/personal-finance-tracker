# How it works

Notes for explaining the project.

## What happens when you add an expense

1. `TransactionForm.jsx` checks the input and calls `save` in `FinanceContext.jsx`.
2. Axios sends `POST /transactions`. An interceptor in `api/client.js` attaches the token.
3. `requireAuth` checks the token and finds the user. `validate` checks the body again.
4. The controller calls `transactionService.create`, which saves to MongoDB with the user's id.
5. The context loads the list and summary again, so cards, charts and history all update.

## Questions you may be asked

**Why check the input twice?** The browser check gives quick feedback. The server check is the one that protects the data, because anyone can call the API without the website.

**What is a JWT?** A signed text holding the user's id and an expiry time. The server signs it with `JWT_SECRET`, so a changed token fails the check. It is signed, not encrypted, so nothing secret goes in it.

**How are passwords stored?** Only as a bcrypt hash, which is slow to guess and cannot be turned back into the password.

**How is one user's data kept from another?** Every query includes the logged-in user's id. Asking for someone else's transaction gives 404. A test checks this.

**Why controllers and services?** Controllers deal with HTTP: read the request, send the response. Services hold the rules and database work, so they can be reused and changed separately.

**Why store money as paise?** Computers cannot hold 0.1 or 0.2 exactly, so `0.1 + 0.2` gives `0.30000000000000004`. Whole paise always add up.

**Why store the date as text?** A calendar day has no time zone. Stored as a time, 1 May in India can turn into 30 April elsewhere. `YYYY-MM-DD` also sorts and compares correctly.

**What is an optimistic update?** Deleting removes the row at once, before the server answers. If the server fails, the row is put back.

**Why the Context API and not Redux?** Only two things are shared: the login, and the filtered data. Context covers that without another library.

**How do budgets carry over?** A limit is saved with its starting month. For any month, the app uses the latest limit set in or before it, so changing it does not alter past months.

**What would you improve next?** Password reset, recurring transactions, and keeping the token in an HttpOnly cookie, which page scripts cannot read.
