# Calendar for Aides

Development version 1.3.0 requires Aides 0.8.0 on the host and a paired app with native presentation 4. The published 1.0.0 package remains available for older apps.

Manage timed and all-day events in an Aides dataset. This component uses local storage and read-only agenda calculations. It requires no external calendar service or account.

## Use a separate test calendar

1. In a debug build, install the validated ZIP in an isolated workspace with Component v1 support. Create a Calendar dataset for an Area and bind its Calendar connector. Select list and agenda for reading. Select commit to allow the native view to request changes.
2. Attach the Calendar view and Upcoming events widget to that binding. Choose a day or **New event**. Confirm the date and enter a title. The app assigns the ID. Select **Create event** and verify the target before approving.
3. Select a start date to view seven days. Drag a title onto a day to request a move. Aides checks the observed event version and dataset revision. If another client already changed an event, reload and reconcile rather than retrying an old edit.
4. Use the previous and next week controls to change the range. The widget covers seven dates starting the local day. The view shows the first 500 events sorted by date. Agenda requests only the seven selected dates.
5. To summarize, authorize a read-only agenda rule with an explicit binding, trigger, time zone and budget. Pick a model separately if desired. Event changes never grant access to another calendar. The agenda projects only dates, titles, counts and range metadata.

The host retains the dataset on removal. Export it from the workspace. Keep stable event IDs and versions for any migration. Check changes on a copy before switching and avoid restoring an old backup over newer events.

## Local schedules and migration

Create or move an all-day event in the calendar grid. Use **Timed meeting** for a specific clock time, review the date, 24-hour time and IANA region, then submit it. The host rejects ambiguous or missing local times at a daylight-saving transition. Expand an event in the table to change its title, date, time or region. Dragging a timed event preserves its local time and region. Reference the selected row when asking Chat to reschedule it.

The Agent can read list and agenda. Enable schedule, list and commit to let it propose a meeting in the current binding. For tomorrow at 3 pm it can send daysFromToday=1 and time=15:00. Inspect the target in the approval dialog. A missing time never becomes a timed meeting by inference. The widget and read-only rules share agenda and list. A query returns up to 500 matching items plus total and partial. The widget uses the authorized local day.

To migrate a v1 calendar, review the manager upgrade for this dataset. It adds empty time and timeZone to old events. Those rows remain all-day. Review and reconnect grants after upgrading. If the revision changed, preview again without restoring a stale snapshot.

在领域中选择日历数据集和时区，允许 list、agenda、schedule 与 commit 后，可以在聊天中请求“明天下午三点安排会议”。核对日期、时区、日程和目标数据集后再批准。升级时旧日程保留全天语义，夏令时跳过或重复的本地时刻需要重新选定。

## Develop

Use Node.js 24.12+ and the [contributor checklist](AGENTS.md).

~~~sh
git clone https://github.com/Aides-Project/components.git .aides-tools
git -C .aides-tools checkout --detach "$(awk -F@ '/uses: Aides-Project/{print $2}' .github/workflows/check.yml)"
AIDES_COMPONENT_CLI=.aides-tools/cli/index.mts node scripts/sync-date.mjs --check
node .aides-tools/cli/index.mts inspect
node .aides-tools/cli/index.mts validate
node .aides-tools/cli/index.mts test
node --test test/*.test.mjs
node .aides-tools/cli/index.mts package
node .aides-tools/cli/index.mts verify dist/calendar-1.3.0.zip dist/calendar-1.3.0.zip.sha256
~~~

Set AIDES_RUNNER to a trusted AidesComponentRunner executable to also run the read-only calculations through QuickJS. For an offline native preview, set AIDES_DESKTOP to an isolated debug AidesDesktop and run node .aides-tools/cli/index.mts preview component views/calendar.json normal test/fixtures/calendar.json. Select October 1, 2026 in the date picker and inspect the next seven days. Repeat with empty, denied and error states.

The date helper is bundled at development time. Regenerate it with `node scripts/sync-date.mjs` after reviewing SDK changes. Set AIDES_COMPONENT_CLI to the tools checkout CLI entry point when it is outside the sibling components directory.

## Distribution

In an Aides version with signed catalog support, open **Components** in the main sidebar and look for this package in the current official list. Check the source and version before confirming. Enable entries separately in an Area. The release app installs only packages from the signed catalog. Use an isolated debug build for ZIP tests.

Only a release maintainer may tag a reviewed commit on the protected default branch. Use a stable vX.Y.Z tag matching the manifest. Tag checks use read-only access. The [central publisher](https://github.com/Aides-Project/components/tree/main/registry) verifies the source identity, tag, commit and successful checks before signing a recommendation. A tag alone does not make the package available. Do not upload assets manually or move an existing tag.

Forks outside Aides-Project publish their own GitHub Release with a verified ZIP and SHA-256 file. They use no official registry credentials and inherit no user permissions.

## Component languages

Native presentation 4 requires Aides 0.8.0. Keep complete English source messages in
`component/locales/en.json`. Add a canonical language file such as `fr.json`
with the same keys. Missing translations use English. Keep IDs, option values,
paths, operation inputs, and approval details unchanged. Check coverage with
`node .aides-tools/cli/index.mts locales component` with the pinned tools checkout.
Use that checkout for all v4 commands until the reviewed workflow pin includes v4.

Use a disposable debug AidesServer and the [isolated developer flow](https://github.com/Aides-Project/components/blob/e1337eb75ffa3eab055106543100abb69d5bdae2/docs/development.md#reproduce-an-isolated-installation) for ZIP checks. Production uses only the official signed catalog.
