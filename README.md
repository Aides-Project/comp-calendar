# Calendar for Aides

Development version 1.4.0 requires Aides 0.8.1 with native presentation 4 and Apple host capability 1 on the host and clients. Keep the last compatible package on older apps.

Choose **Aides Calendar** to work in a local dataset without an external account. Choose **Apple Calendar** to work directly with a calendar on a selected Mac. Each source has its own connector and pages. Enabling one never copies events to the other. The agenda widget, agenda skill and scheduled summaries stay local.

## Connect Apple Calendar

1. Enable **Apple Calendar** in the intended Area and select the target Mac and operations. Authorize Calendar on that Mac when prompted. Keep the Mac unlocked for interactive requests. If access is denied, review Calendar permissions in macOS Privacy & Security and reconnect that source. Never substitute another calendar with the same name.
2. To add events only, choose `create` and attach **Add to Apple Calendar**. This page performs no reads. With write-only permission, macOS supplies the destination. To choose an account and calendar, use full access and select the source. Aides still limits the binding to the selected actions.
3. To browse, enable `list` and attach **Apple Calendar events**. Enable `get` for notes and alerts. Enter a start and exclusive end as two dates such as `2027-03-14` and `2027-03-21` in the selected Mac’s time zone, or as timestamps with offsets. Search by title or location. A blank range does no calendar query. Each search returns up to 25 results. Enter the next offset to continue and reset to zero after changing filters.
4. For edits or deletion, enable the corresponding operations on a writable calendar. Expand an occurrence and select its scope. **This occurrence** is the default. **This and all following** includes the selected occurrence and requires a repeating series. Invitations, events with guests, read-only sources and unsupported or truncated records cannot be changed. This connector never sends invitations.
5. Review the calendar, time zone, times and scope before approval. Shared calendars can notify other people and sync to other devices. If the event changed or moved, search again and review a new proposal. After a changed binding or revoked access, reconnect explicitly. A failed request never moves to another Mac or the local dataset.

### Enter dates and alerts

Use RFC 3339 timestamps with seconds and a UTC offset that matches the IANA zone at that instant. For a timed event across the spring clock change in `America/Los_Angeles`, use `2027-03-14T01:15:00-08:00` through `2027-03-14T03:15:00-07:00`. That is one hour. A trailing `Z` represents an absolute UTC time. The event table shows UTC and the event’s zone separately. For an all-day event use midnight to the next midnight in that zone. Intervals span at most 366 days.

For a repeating event choose daily, weekly, monthly or yearly and 2–365 occurrences including the first. Use **Review repeating events** to submit the series. Enter an alert from 0 (at start) through 40,320 minutes before start, or -1 for none. Replacing alerts removes previous alerts. Apple Calendar owns these notifications. Changes to notes and alerts have separate review actions.

A receipt of `submitted` means Calendar accepted a write without a read-back. A receipt of `verified` confirms a read-back on the selected Mac. Neither confirms iCloud delivery. If delivery is uncertain, inspect Calendar on the selected Mac before considering another request.

在领域中单独连接 **Apple 日历**。只添加日程时，选择 `create` 和「添加到 Apple 日历」，只写权限下由 macOS 提供目标日历。浏览或编辑时，在所选 Mac 上授予完整日历权限，选择账户和日历，再按需启用 `list`、`get`、`update` 与 `delete`，绑定「Apple 日历日程」。修改前核对日历、时间、重复范围和共享影响。结果不明时请先检查系统日历，避免重复写入。原有本地日程、小组件与规则保持独立。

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
node .aides-tools/cli/index.mts test component test/fixtures/contracts-apple.json
node .aides-tools/cli/index.mts locales component
AIDES_COMPONENT_CLI=.aides-tools/cli/index.mts node --test test/*.test.mjs
node .aides-tools/cli/index.mts package
node .aides-tools/cli/index.mts verify dist/calendar-1.4.0.zip dist/calendar-1.4.0.zip.sha256
~~~

Set AIDES_RUNNER to a trusted AidesComponentRunner executable to also run the read-only calculations through QuickJS. For an offline native preview, set AIDES_DESKTOP to an isolated debug AidesDesktop and run node .aides-tools/cli/index.mts preview component views/calendar.json normal test/fixtures/calendar.json. Select October 1, 2026 in the date picker and inspect the next seven days. Repeat with empty, denied and error states.

To check the system pages offline, use the same isolated preview host with `views/addevent.json` and `views/systemcalendar.json`. The file `test/fixtures/systemcalendar.json` provides a recurring event, an invitation and an all-day event. Repeat in English and Simplified Chinese. The fixture never grants a system permission. After setting `AIDES_DEBUG_SERVER` to a trusted debug executable, use the following command for local dataset retention. Append a verified previous archive to rehearse an upgrade.

~~~sh
node .aides-tools/cli/isolated.mts dist/calendar-1.4.0.zip test/fixtures/isolated.json
~~~

Repeat the write-only and full-access tests separately with a disposable calendar and an approved test identity before releasing. Check the executing Mac’s actual Calendar app, denial, revoked access, stale occurrences and interruptions. Use only the signed official catalog in production.

The date helper is bundled at development time. Regenerate it with `node scripts/sync-date.mjs` after reviewing SDK changes. Set AIDES_COMPONENT_CLI to the tools checkout CLI entry point when it is outside the sibling components directory.

## Distribution

In an Aides version with signed catalog support, open **Components** in the main sidebar and look for this package in the current official list. Check the source and version before confirming. Enable entries separately in an Area. The release app installs only packages from the signed catalog. Use an isolated debug build for ZIP tests.

Only a release maintainer may tag a reviewed commit on the protected default branch. Use a stable vX.Y.Z tag matching the manifest. Tag checks use read-only access. The [central publisher](https://github.com/Aides-Project/components/tree/main/registry) verifies the source identity, tag, commit and successful checks before signing a recommendation. A tag alone does not make the package available. Do not upload assets manually or move an existing tag.

Forks outside Aides-Project publish their own GitHub Release with a verified ZIP and SHA-256 file. They use no official registry credentials and inherit no user permissions.

## Component languages

This release uses native presentation 4 on Aides 0.8.1. Keep complete English source messages in
`component/locales/en.json`. Add a canonical language file such as `fr.json`
with the same keys. Missing translations use English. Keep IDs, option values,
paths, operation inputs, and approval details unchanged. Check coverage with
`node .aides-tools/cli/index.mts locales component` with the pinned tools checkout.
During development, use the matching tools checkout with the Apple v1 contract until the shared workflow pin includes it.

Use a disposable debug AidesServer and the [isolated developer flow](https://github.com/Aides-Project/components/blob/1148f26b28a698cbe842ac3bab62f0c66e4125aa/docs/development.md#reproduce-an-isolated-installation) for ZIP checks. Production uses only the official signed catalog.
