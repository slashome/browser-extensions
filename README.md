# browser-extensions

My browser extensions, one folder each.

## Install an extension

1. Open `chrome://extensions`.
2. Turn on **Developer mode** (top right).
3. Click **Load unpacked** and pick the extension folder (for example `tab-sorter`).

## Tab Sorter

Folder: `tab-sorter`. Needs Chrome 121 or newer.

Sorts the tabs of the current window by the last time you looked at them: the tab you have not seen for the longest time goes to the left, the one you saw last goes to the right.

It never sorts on its own. Tabs move only when you ask:

- click the Tab Sorter icon in the toolbar, or
- press **Alt+Shift+S** (Option+Shift+S on Mac). You can change the shortcut at `chrome://extensions/shortcuts`.

Ordering rules:

- **Pinned tabs** are sorted among themselves and stay in the pinned area.
- **Tab groups** stay whole and together. Tabs inside a group are sorted the same way.
- A group takes its place from **its most recently viewed tab**: a group whose newest tab you saw five minutes ago sits among the tabs you saw about five minutes ago.
- A tab with no known last view counts as the oldest.

Permission: `tabGroups`, only to move whole groups. It does not read your page addresses or titles.
