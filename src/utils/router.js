import { getTopicMeta, getUnitById } from "../content/units.js";

export function parseHashRoute(hash = window.location.hash) {
  const clean = hash.replace(/^#/, "");

  if (clean.startsWith("/topic/")) {
    const topicId = decodeURIComponent(clean.slice("/topic/".length).split("?")[0]);
    if (getTopicMeta(topicId)) {
      return { view: "topic", topicId };
    }
  }

  if (clean.startsWith("/unit/")) {
    const unitId = decodeURIComponent(clean.slice("/unit/".length).split("?")[0]);
    if (getUnitById(unitId)) {
      return { view: "unit", unitId };
    }
  }

  return { view: "dashboard", anchorId: clean && !clean.startsWith("/") ? clean : null };
}

export function topicHref(topicId) {
  return `#/topic/${encodeURIComponent(topicId)}`;
}

export function unitHref(unitId) {
  return `#/unit/${encodeURIComponent(unitId)}`;
}

export function dashboardHref() {
  return "#/";
}

export function navigateTo(href) {
  window.location.hash = href.startsWith("#") ? href : `#${href}`;
}
