const globLoaders = import.meta.glob("./unit-*.js");

const TOPIC_LOADERS = Object.fromEntries(
  Object.entries(globLoaders).map(([filePath, loader]) => {
    const id = filePath.replace(/^\.\//, "").replace(/\.js$/, "");
    return [id, loader];
  })
);

const CONTENT_CACHE = new Map();

export const READY_TOPIC_IDS = Object.keys(TOPIC_LOADERS).sort();

export function hasTopicContent(topicId) {
  return Boolean(TOPIC_LOADERS[topicId]);
}

export function getCachedTopicContent(topicId) {
  return CONTENT_CACHE.get(topicId) || null;
}

export async function loadTopicContent(topicId) {
  if (CONTENT_CACHE.has(topicId)) {
    return CONTENT_CACHE.get(topicId);
  }
  const loader = TOPIC_LOADERS[topicId];
  if (!loader) {
    return null;
  }
  const mod = await loader();
  const lesson = mod?.default || null;
  if (lesson) {
    CONTENT_CACHE.set(topicId, lesson);
  }
  return lesson;
}
