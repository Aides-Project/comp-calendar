# Changelog

## 1.5.0

### Added

- See seven days of workspace events in Chat, including the date, time zone and all-day status of each event.
- Review a separate, time-limited Apple Calendar result on the requesting device. The card shows start and end times without locations or notes. Write-only access cannot read events.

### Upgrade

- This development candidate requires Aides 0.8.3 and chat summary capability 1. No new permissions or dataset migration are needed for the cards.

## 1.4.0

The following changes are in development for 1.4.0.

### Added

- Connect Apple Calendar to one selected Mac and source. Workspace datasets, the agenda widget, Skills and scheduled summaries remain independent.
- Add events with write-only access. Use a separate page to search by date, inspect details and review edits, alerts or deletion against the observed occurrence and revision.
- Create bounded recurring series and all-day events with explicit time-zone offsets. Receipts distinguish accepted submissions from writes verified on the selected Mac.

### Upgrade

- Review grants for the new connector. It requires Apple host capability 1 and native presentation 4. Existing workspace calendars need no additional migration.

## 1.3.0

### Added

- Schedule timed events in a local time zone, check date ranges and review meeting proposals from Chat.
- Check local times at daylight-saving transitions to catch missing or ambiguous times.

### Upgrade

- Review the dataset upgrade. Existing all-day events keep their dates and gain empty time and time zone fields.
- Use native presentation 4 and review grants before re-enabling upgraded bindings.

## 1.2.0

### Changed

- This development milestone introduced shared English and Simplified Chinese messages with native presentation 3. It left existing data and permissions unchanged.

## 1.1.0

### Improved

- This development milestone introduced native date entry and stable event IDs. Navigate weeks or move events by keyboard or drag.

### Upgrade

- Paired clients needed native presentation 2. The dataset format stayed the same.

## 1.0.0

### Added

- Create all-day events in a local calendar and drag them to reschedule. Revision checks guard against conflicting changes.
- Calculate a seven-day agenda and see upcoming events in a widget.
