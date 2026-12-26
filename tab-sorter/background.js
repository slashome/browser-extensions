import { sortCurrentWindow } from "./sort-tabs.js";

chrome.action.onClicked.addListener(() => sortCurrentWindow(chrome));
