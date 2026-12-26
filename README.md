# Calendar for Aides

## Overview

Plan all-day events and timed meetings in an Aides workspace. Each Area
uses the calendar dataset you choose. The weekly agenda, widget and
scheduled summaries read that dataset. You can use them without an external
calendar account.

The signed 1.3.0 package works with workspace calendars only.

## Features

- Add an all-day event from the calendar grid. Move it by keyboard or drag
  its title to another date.
- Choose **Timed meeting** for a specific local time and time zone. Dragging
  a meeting preserves both. Expand its row to edit the title, date, time or zone.
- Move between weeks or pick a start date. **Upcoming events** starts on
  the current day in the authorized time zone.
- Ask **Summarize agenda** for seven dates, or schedule a read-only summary.
  The calendar view shows the first 500 events sorted by date. An agenda
  query reads only the requested dates and reports the total and whether
  the result is partial when more than 500 events match.

## Getting started

1. Open **Components** in the main sidebar. Find Calendar in the signed
   official catalog, check the source and compatible version, then install it.
2. Add Calendar to an Area. Create or select a dataset for the Calendar
   connector. Enable `list` and `agenda` for reading, and `commit` if you
   want to create or change events.
3. Attach the Calendar view and, optionally, **Upcoming events** to the same
   dataset. Choose a day or **New event**, check the date, enter a title
   and choose **Create event**. Aides assigns the event ID.
4. Check the target and date before approval. If another device has changed
   the event or dataset, reload and review the latest copy before editing.

## Examples

- Ask “What’s on my calendar for the seven days starting October 1, 2026?”
  The agenda covers October 1 through 7. Events without a time stay all-day.
- Ask “Schedule a project review tomorrow at 3 pm.” Check the proposed date,
  24-hour time, time zone and target dataset. To reschedule it, reference the
  event row in Chat. Give an explicit time for a timed meeting.
- For a meeting in `America/Los_Angeles`, choose another time if the local
  clock skips or repeats the time you entered at a daylight-saving transition.

在领域中选择日历数据集和时区，允许 `list`、`agenda`、`schedule` 与 `commit` 后，可以在聊天中请求“明天下午三点安排会议”。核对日期、时区、日程和目标数据集后再批准。升级时旧日程保留全天语义，夏令时跳过或重复的本地时刻需要重新选定。

## Requirements

Timed events and meeting proposals in 1.3.0 require Aides 0.8.0 or later
and native presentation 4. Keep the last compatible package on older apps.
The 1.0.0 package supports all-day events on Aides 0.5.0 or later.

For a version 1 dataset, review the upgrade preview in the component manager.
It adds empty `time` and `timeZone` fields to preserve all-day events.
If the dataset revision changes, request another preview. Review grants
before reconnecting the upgraded dataset.

## Permissions

- **Read events.** Grant `list` for the selected dataset. The widget,
  Skill and agenda rules also need `agenda`. Summaries can include event
  titles, dates, times, zones and counts. Choose a model separately if needed.
- **Propose changes.** Grant `schedule`, `list` and `commit` for meeting
  proposals in Chat. The host checks the dataset revision and the observed
  event version before applying an edit.
- **Run summaries.** Authorize a read-only rule with its own binding,
  trigger, time zone and budget. Editing an event grants no access to other
  calendars.

Removing Calendar leaves the dataset in the workspace. You can export it
there. Keep event IDs and versions intact, test migrations on a copy and
avoid restoring an old backup over newer events.

## Development

### Local calendar tests

Use an isolated debug workspace with Component v1 support and the validated
archive. Bind a disposable dataset as described above. For a meeting tomorrow
at 3 pm, test `daysFromToday=1` and `time=15:00`. Verify the proposal against
the selected time zone and reject stale versions from a second client.

For older development builds, 1.1.0 required Aides 0.6.0 with native
presentation 2 and 1.2.0 required Aides 0.7.0 with native presentation 3.

### Chat summaries in the 1.5.0 development build

This candidate requires Aides 0.8.3, native presentation 4, chat summary
capability 1 and Apple host capability 1. It adds no grants. Older clients
should keep the last compatible signed package.

Ask for seven days starting on a specific date in **Aides Calendar**. After
an authorized read, Chat reuses the agenda widget's list. Each event shows
its civil date, title, time, time zone and all-day flag. Empty time and zone
mean an all-day event. The first and last dates both count. **Open in
component** requires an independently enabled widget and Calendar view on
the same binding.

Ask separately for **Apple Calendar** events in a range with an exclusive
end. The system calendar card shows approved titles, UTC start and end,
the original time zone and all-day status on the requesting device while
access lasts. A day at a clock change can span 23 or 25 hours. Write-only
access cannot supply a result. Notes, location, identifiers and editing
controls stay out of these cards.

Expanding either list never repeats the query. Check partial results in
the original view. A revoked, changed or expired source may make a card
unavailable. Reconnect explicitly before asking again.

在聊天中指定 Aides 本地日历和起始日期，查看包含首尾两天的七天日程。全天日程保留原日期，定时会议显示原时区。Apple 日历需单独授权读取，在发起设备上限时显示，结束时间不计入范围。只写权限无法查看日程。来源过期或撤权后需重新核对授权，展开卡片不会重新查询。

### Apple Calendar preview for 1.4.0

The earlier 1.4.0 development build requires Aides 0.8.1, native presentation 4 and Apple
host capability 1 on the host and clients. Choose **Aides Calendar** for
the local dataset or **Apple Calendar** for a calendar on a selected Mac.
Each has its own connector and pages. Enabling one never copies events
to the other. The widget, agenda Skill and scheduled summaries stay local.

1. Enable **Apple Calendar** in the intended Area and select the target Mac and operations. Authorize Calendar on that Mac when prompted. Keep the Mac unlocked for interactive requests. If access is denied, review Calendar permissions in macOS Privacy & Security and reconnect that source. Never substitute another calendar with the same name.
2. To add events only, choose `create` and attach **Add to Apple Calendar**. This page performs no reads. With write-only permission, macOS supplies the destination. To choose an account and calendar, use full access and select the source. Aides still limits the binding to the selected actions.
3. To browse, enable `list` and attach **Apple Calendar events**. Enable `get` for notes and alerts. Enter a start and exclusive end as two dates such as `2027-03-14` and `2027-03-21` in the selected Mac’s time zone, or as timestamps with offsets. Search by title or location. A blank range does no calendar query. Each search returns up to 25 results. Enter the next offset to continue and reset to zero after changing filters.
4. For edits or deletion, enable the corresponding operations on a writable calendar. Expand an occurrence and select its scope. **This occurrence** is the default. **This and all following** includes the selected occurrence and requires a repeating series. Invitations, events with guests, read-only sources and unsupported or truncated records cannot be changed. This connector never sends invitations.
5. Review the calendar, time zone, times and scope before approval. Shared calendars can notify other people and sync to other devices. If the event changed or moved, search again and review a new proposal. After a changed binding or revoked access, reconnect explicitly. A failed request never moves to another Mac or the local dataset.

#### Enter dates and alerts

Use RFC 3339 timestamps with seconds and a UTC offset that matches the IANA zone at that instant. For a timed event across the spring clock change in `America/Los_Angeles`, use `2027-03-14T01:15:00-08:00` through `2027-03-14T03:15:00-07:00`. That is one hour. A trailing `Z` represents an absolute UTC time. The event table shows UTC and the event’s zone separately. For an all-day event use midnight to the next midnight in that zone. Intervals span at most 366 days.

For a repeating event choose daily, weekly, monthly or yearly and 2–365 occurrences including the first. Use **Review repeating events** to submit the series. Enter an alert from 0 (at start) through 40,320 minutes before start, or -1 for none. Replacing alerts removes previous alerts. Apple Calendar owns these notifications. Changes to notes and alerts have separate review actions.

A receipt of `submitted` means Calendar accepted a write without a read-back. A receipt of `verified` confirms a read-back on the selected Mac. Neither confirms iCloud delivery. If delivery is uncertain, inspect Calendar on the selected Mac before considering another request.

在领域中单独连接 **Apple 日历**。只添加日程时，选择 `create` 和「添加到 Apple 日历」，只写权限下由 macOS 提供目标日历。浏览或编辑时，在所选 Mac 上授予完整日历权限，选择账户和日历，再按需启用 `list`、`get`、`update` 与 `delete`，绑定「Apple 日历日程」。修改前核对日历、时间、重复范围和共享影响。结果不明时请先检查系统日历，避免重复写入。原有本地日程、小组件与规则保持独立。

### Build and verify

Use Node.js 24.12+ and the [contributor checklist](AGENTS.md). The existing
workflow pin predates chat summaries. To test this candidate, put a
reviewed chat-capable tools checkout in `.aides-tools` and skip the first
two commands. Keep release checks on hold until the matching reviewed
tools revision is available and pinned across all workflows.

~~~sh
git clone https://github.com/Aides-Project/components.git .aides-tools
git -C .aides-tools checkout --detach "$(awk -F@ '/uses: Aides-Project/{print $2}' .github/workflows/check.yml)"
AIDES_COMPONENT_CLI=.aides-tools/cli/index.mts node scripts/sync-date.mjs --check
node .aides-tools/cli/index.mts inspect
node .aides-tools/cli/index.mts validate
node .aides-tools/cli/index.mts test
node .aides-tools/cli/index.mts test component test/fixtures/contracts-apple.json
node .aides-tools/cli/index.mts test component test/fixtures/contracts-chat.json
node .aides-tools/cli/index.mts locales component
AIDES_COMPONENT_CLI=.aides-tools/cli/index.mts node --test test/*.test.mjs
node .aides-tools/cli/index.mts package
node .aides-tools/cli/index.mts verify dist/calendar-1.5.0.zip dist/calendar-1.5.0.zip.sha256
~~~

Set `AIDES_RUNNER` to a trusted AidesComponentRunner executable to also run the read-only calculations through QuickJS. For an offline native preview, set `AIDES_DESKTOP` to an isolated debug AidesDesktop and run `node .aides-tools/cli/index.mts preview component views/calendar.json normal test/fixtures/calendar.json`. Select October 1, 2026 in the date picker and inspect the next seven days. Repeat with empty, denied and error states.

To check the system pages offline, use the same isolated preview host with `views/addevent.json` and `views/systemcalendar.json`. The file `test/fixtures/systemcalendar.json` provides a recurring event, an invitation and an all-day event. Repeat in English and Simplified Chinese. The fixture never grants a system permission. After setting `AIDES_DEBUG_SERVER` to a trusted debug executable, use the following command for local dataset retention. Append a verified previous archive to rehearse an upgrade.

~~~sh
node .aides-tools/cli/isolated.mts dist/calendar-1.5.0.zip test/fixtures/isolated.json
node .aides-tools/cli/isolated.mts dist/calendar-1.5.0.zip test/fixtures/isolated-agenda.json
~~~

For a chat regression, use the synthetic events from `test/fixtures/calendar.json`
in an isolated Area. Bind the widget and view to that dataset. Ask for
October 1–7 and check the three entries against `contracts-chat.json`.
Test an empty week, then revoke access. Reopen the conversation and
verify that event details and navigation are unavailable. Repeat for the
system calendar with a disposable source, checking a midnight crossing,
the daylight-saving boundary, expiration and denial.

Repeat the write-only and full-access tests separately with a disposable calendar and an approved test identity before releasing. Check the executing Mac’s actual Calendar app, denial, revoked access, stale occurrences and interruptions. Use only the signed official catalog in production.

The date helper is bundled at development time. Regenerate it with `node scripts/sync-date.mjs` after reviewing SDK changes. Set `AIDES_COMPONENT_CLI` to the tools checkout CLI entry point when it is outside the sibling components directory.

Use a disposable debug AidesServer and the [isolated developer flow](https://github.com/Aides-Project/components/blob/828107a216a45b46ed651277db66817246dd186d/docs/development.md#reproduce-an-isolated-installation)
for ZIP checks. Only files under `component/` enter the package.

### Component languages

Keep complete English source messages in `component/locales/en.json`.
Add a canonical language file such as `fr.json` with the same keys.
Missing translations use English. Keep IDs, option values, paths,
operation inputs and approval details unchanged. Check coverage with
`node .aides-tools/cli/index.mts locales component` using the pinned tools.

## Contributing

Follow [CONTRIBUTING.md](CONTRIBUTING.md) and the [development checklist](AGENTS.md).
Include a synthetic regression case. Document user-visible changes in the
[changelog](CHANGELOG.md) and keep the README in sync with the manifest.

Only a release maintainer may tag a reviewed commit on the protected default branch. Use a stable vX.Y.Z tag matching the manifest. Tag checks use read-only access. The [central publisher](https://github.com/Aides-Project/components/tree/main/registry) verifies the source identity, tag, commit and successful checks before signing a recommendation. A tag alone does not make the package available. Do not upload assets manually or move an existing tag.

Forks outside Aides-Project publish their own GitHub Release with a verified ZIP and SHA-256 file. They use no official registry credentials and inherit no user permissions.

Official GitHub Releases display the history of signed versions. Install
official packages through the signed catalog in Aides.

## License

[MIT](LICENSE). Retain the copyright and permission notice in copies.
