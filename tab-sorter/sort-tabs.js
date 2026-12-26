const UNGROUPED = -1;

const lastViewOf = (tab) => tab.lastAccessed ?? 0;

const byLastView = (left, right) => lastViewOf(left) - lastViewOf(right);

const byNewestTab = (left, right) => left.newestView - right.newestView;

const sortedByLastView = (tabs) => [...tabs].sort(byLastView);

function groupBlock(groupId, tabs) {
  const sortedTabs = sortedByLastView(tabs);
  return {
    groupId,
    tabs: sortedTabs,
    newestView: lastViewOf(sortedTabs.at(-1)),
  };
}

function singleTabBlock(tab) {
  return { groupId: UNGROUPED, tabs: [tab], newestView: lastViewOf(tab) };
}

function tabsByGroup(tabs) {
  const groups = new Map();
  for (const tab of tabs) {
    const members = groups.get(tab.groupId) ?? [];
    members.push(tab);
    groups.set(tab.groupId, members);
  }
  return groups;
}

function blocksOf(unpinnedTabs) {
  const ungrouped = unpinnedTabs.filter((tab) => tab.groupId === UNGROUPED);
  const grouped = unpinnedTabs.filter((tab) => tab.groupId !== UNGROUPED);
  const groups = [...tabsByGroup(grouped)].map(([groupId, tabs]) => groupBlock(groupId, tabs));
  return [...ungrouped.map(singleTabBlock), ...groups].sort(byNewestTab);
}

export function plannedLayout(tabs) {
  const inStripOrder = [...tabs].sort((left, right) => left.index - right.index);
  const pinnedBlocks = sortedByLastView(inStripOrder.filter((tab) => tab.pinned)).map(singleTabBlock);
  const unpinnedBlocks = blocksOf(inStripOrder.filter((tab) => !tab.pinned));
  return [...pinnedBlocks, ...unpinnedBlocks];
}

function createStrip(tabs) {
  const ids = [...tabs].sort((left, right) => left.index - right.index).map((tab) => tab.id);
  return {
    indexOf: (tabId) => ids.indexOf(tabId),
    moveTo(tabIds, index) {
      const from = ids.indexOf(tabIds[0]);
      ids.splice(from, tabIds.length);
      ids.splice(index, 0, ...tabIds);
    },
  };
}

async function placeGroup(api, strip, block, index) {
  const tabIds = block.tabs.map((tab) => tab.id);
  const firstIndex = Math.min(...tabIds.map(strip.indexOf));
  if (firstIndex !== index) {
    await api.tabGroups.move(block.groupId, { index });
    const currentOrder = tabIds.toSorted((left, right) => strip.indexOf(left) - strip.indexOf(right));
    strip.moveTo(currentOrder, index);
  }
  await placeTabs(api, strip, block.tabs, index);
}

async function placeTabs(api, strip, tabs, startIndex) {
  for (const [offset, tab] of tabs.entries()) {
    const index = startIndex + offset;
    if (strip.indexOf(tab.id) !== index) {
      await api.tabs.move(tab.id, { index });
      strip.moveTo([tab.id], index);
    }
  }
}

async function placeBlock(api, strip, block, index) {
  if (block.groupId === UNGROUPED) {
    await placeTabs(api, strip, block.tabs, index);
  } else {
    await placeGroup(api, strip, block, index);
  }
}

export async function sortCurrentWindow(api) {
  const tabs = await api.tabs.query({ currentWindow: true });
  const strip = createStrip(tabs);
  let index = 0;
  for (const block of plannedLayout(tabs)) {
    await placeBlock(api, strip, block, index);
    index += block.tabs.length;
  }
}
