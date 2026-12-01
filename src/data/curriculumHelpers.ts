import { DocResource, YouTubeResource } from '../types/academy';

export function ytSearch(
  id: string,
  title: string,
  channel: string,
  searchQuery: string,
  description: string,
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced',
  duration: string,
  topicRelevance: string
): YouTubeResource {
  const encoded = encodeURIComponent(searchQuery);
  return {
    id,
    title,
    channel,
    url: `https://www.youtube.com/results?search_query=${encoded}`,
    description,
    difficulty,
    duration,
    topicRelevance,
  };
}

export function docLink(
  id: string,
  title: string,
  source: string,
  url: string,
  type: DocResource['type'],
  description: string
): DocResource {
  return { id, title, source, url, type, description };
}
