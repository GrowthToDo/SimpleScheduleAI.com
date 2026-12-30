# Contact form Apps Script: the offer question (2026-12-30)

The contact form (`src/components/ui/forms/ContactForm.astro`, on /contact) posts to its own Google Apps
Script web app, separate from the leads script in `leads-apps-script.md`. Its URL ends `...RSJJ/exec`.
The repo has no copy of that script's code. What is known from the form: the script stores `name`,
`email` and `message`, drops a submission whose hidden `website` field is filled, and replies
`{ "result": "success" }`.

## What changed in the form (two-offer launch)

The form now asks a required question, "Which are you interested in?", with three answers:
`Scheduling service`, `Scheduling software`, `Not sure yet`. A button can preselect it:
`/contact?offer=service`, `/contact?offer=software` or `/contact?offer=unsure`.

The answer travels two ways:

1. **Inside the message**, as a line `Interested in: Scheduling software` after the visitor's text and before
   the "Heard about us" lines. This works with the live script as it is today, so **no script change is
   needed for the launch**.
2. **As its own field**, `interest`, in the JSON body, next to `name`, `email`, `message`, `website` and
   `timestamp`. The live script ignores it until the steps below are done.

GA4: the `generate_lead` event from this form now also carries `offer_interest` with the same answer.

## Optional: give the answer its own sheet column

Do this in the founder's Chrome, not from the repo. Do not change anything else in the script.

1. Open the contact script (the web app URL ends `...RSJJ/exec`) in the Apps Script editor.
2. Find the line in `doPost` that writes the row, usually `sheet.appendRow([...])`. Add the new value at the
   end of that list, for example `data.interest || ''`. The variable that holds the parsed body may have a
   different name than `data` in the live code; use whatever the other fields use.
3. In the sheet the script writes to, type the header `Interested in` in the next empty column of row 1.
4. If the script sends a team alert email, add a line such as `'Interested in: ' + (data.interest || '')`
   to its body.
5. **Deploy > Manage deployments**, pencil, **Version: New version**, **Deploy**. Never "New deployment",
   which changes the URL.
6. Test from /contact?offer=software with your own work email. The new row should show
   `Scheduling software` in the new column, and the message should still end with the `Interested in` line.
   Delete the test row.

Record the date and the deployed version number here once done.
