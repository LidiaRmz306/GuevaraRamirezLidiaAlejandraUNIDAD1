import { SitemapNode, Sitemap } from './Sitemap';

export interface SearchResult {
  node: SitemapNode;
  score: number;
  matchedFields: string[];
}

export class SearchEngine {
  private sitemap: Sitemap;
  
  constructor(sitemap: Sitemap) {
    this.sitemap = sitemap;
  }

  /**
   * Performs a search on the sitemap nodes, calculating relevance scores
   */
  public search(query: string): SearchResult[] {
    const cleanQuery = query.toLowerCase().trim();
    if (!cleanQuery) return [];

    const nodes = this.sitemap.getAllNodes();
    const results: SearchResult[] = [];

    for (const node of nodes) {
      let score = 0;
      const matchedFields: string[] = [];

      const label = node.label.toLowerCase();
      const desc = node.description.toLowerCase();
      const id = node.id.toLowerCase();
      const url = node.url.toLowerCase();

      // Exact match in title (Highest weight)
      if (label === cleanQuery) {
        score += 100;
        matchedFields.push('Título exacto');
      } else if (label.includes(cleanQuery)) {
        // Partial match in title
        score += 40;
        matchedFields.push('Título');
      }

      // Match in description
      if (desc.includes(cleanQuery)) {
        score += 15;
        matchedFields.push('Descripción');
      }

      // Match in path ID
      if (id.includes(cleanQuery)) {
        score += 10;
        matchedFields.push('Identificador');
      }

      // Match in URL
      if (url.includes(cleanQuery)) {
        score += 5;
        matchedFields.push('Enlace');
      }

      if (score > 0) {
        results.push({
          node,
          score,
          matchedFields
        });
      }
    }

    // Sort by score descending
    return results.sort((a, b) => b.score - a.score);
  }
}
