# Calendar for Aides

Manage all-day events in an Aides dataset. This component uses local storage and read-only agenda calculations. It requires no external calendar service or account.

## Use a separate test calendar

1. Install the validated ZIP in an isolated workspace with Component v1 support. Create a Calendar dataset for an Area and bind its Calendar connector. Select list and agenda for reading. Select commit to allow the native view to request changes.
2. Attach the Calendar view and Upcoming events widget to that binding. Enter a date in YYYY-MM-DD form, a title and a unique event ID. Select **Create event** and verify the target before approving.
3. Select a start date to view seven days. Drag a title onto a day to request a move. Aides checks the observed event version and dataset revision. If another client already changed an event, reload and reconcile rather than retrying an old edit.
4. In the form, **Seven days from this date** shows the selected range. The widget covers seven dates starting today in UTC. The view shows the first 500 events sorted by date. The agenda can scan up to 4,000 events and stops at a changed revision.
5. To summarize, authorize a read-only agenda rule with an explicit binding, trigger, time zone and budget. Pick a model separately if desired. Event changes never grant access to another calendar. The agenda projects only dates, titles, counts and range metadata.

The host retains the dataset on removal. Export it from the workspace. Keep stable event IDs and versions for any migration. Check changes on a copy before switching and avoid restoring an old backup over newer events.

## Develop

Use Node.js 24.12+ and the [contributor checklist](AGENTS.md).

~~~sh
git clone https://github.com/Aides-Project/components.git .aides-tools
git -C .aides-tools checkout --detach "$(awk -F@ '/uses: Aides-Project/{print $2}' .github/workflows/check.yml)"
node .aides-tools/cli/index.mts inspect
node .aides-tools/cli/index.mts validate
node .aides-tools/cli/index.mts test
node --test test/*.test.mjs
node .aides-tools/cli/index.mts package
node .aides-tools/cli/index.mts verify dist/*.zip dist/*.sha256
~~~

Set AIDES_RUNNER to a trusted AidesComponentRunner executable to also run the read-only calculations through QuickJS. For an offline native preview, set AIDES_DESKTOP to an isolated debug AidesDesktop and run node .aides-tools/cli/index.mts preview component views/calendar.json normal test/fixtures/calendar.json. Select October 1, 2026 in the date picker and inspect the next seven days. Repeat with empty, denied and error states.

## Distribution

In an Aides version with signed catalog support, open **Settings → Components** and look for this package in the current official list. Check the source and version before confirming. Enable entries separately in an Area. A local ZIP creates an independent installation.

Only a release maintainer may tag a reviewed commit on the protected default branch. Use a stable vX.Y.Z tag matching the manifest. Tag checks use read-only access. The [central publisher](https://github.com/Aides-Project/components/tree/main/registry) verifies the source identity, tag, commit and successful checks before signing a recommendation. A tag alone does not make the package available. Do not upload assets manually or move an existing tag.

Forks outside Aides-Project publish their own GitHub Release with a verified ZIP and SHA-256 file. They use no official registry credentials and inherit no user permissions.
