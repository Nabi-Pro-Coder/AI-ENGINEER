import React, { useEffect, useState } from 'react';
import {
  Bookmark,
  Bot,
  ExternalLink,
  RefreshCw,
  Search,
  Sparkles,
} from 'lucide-react';
import { UNIVERSE_DOMAINS } from '../../data/universe/domains';
import {
  fetchUniverseDiscovery,
  hydrateUniverseTechnology,
} from '../../services/geminiClient';
import { DiscoveryItem } from '../../types/academy';
import { useAcademy } from '../../context/AcademyContext';

export const UniverseDiscoveryPanel: React.FC = () => {
  const {
    isBookmarked,
    toggleItemBookmark,
    registerHydratedTechnology,
    openUniverseTech,
    openTutorWithPrompt,
    notify,
  } = useAcademy();

  const [queryText, setQueryText] = useState('robotics spatial quantum inference');
  const [domainFilter, setDomainFilter] = useState('');
  const [sourceFilter, setSourceFilter] = useState<'all' | 'github' | 'arxiv' | 'openalex'>('all');
  const [items, setItems] = useState<DiscoveryItem[]>([]);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [fetchedAt, setFetchedAt] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [hydratingId, setHydratingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadDiscovery = async (refresh = false) => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetchUniverseDiscovery({
        q: queryText.trim() || 'emerging engineering technology',
        domain: domainFilter,
        source: sourceFilter,
        refresh,
      });
      setItems(res.items || []);
      setWarnings(res.warnings || []);
      setFetchedAt(res.fetchedAt || new Date().toISOString());
    } catch (err) {
      setErrorMsg((err as Error).message || 'Live discovery request failed.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDiscovery(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleOpenAsTechPage = async (item: DiscoveryItem) => {
    setHydratingId(item.id);
    try {
      const cleanName = item.title.includes('/') ? item.title.split('/').pop() || item.title : item.title;
      const res = await hydrateUniverseTechnology({
        topicTitle: cleanName.slice(0, 120),
        domainId: domainFilter || 'emerging-experimental',
      });
      registerHydratedTechnology(res.technology);
      openUniverseTech(res.technology.id);
      notify(`Created verified Knowledge Page for "${res.technology.title}".`, 'success');
    } catch (err) {
      notify((err as Error).message || 'Could not hydrate full technology page.', 'error');
    } finally {
      setHydratingId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="glass-panel rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-display font-semibold text-white">
              Live Verified Technology Discovery
            </h3>
            <p className="text-xs text-slate-400">
              Queries GitHub Repositories, arXiv Atom Preprints, and OpenAlex Scholarly Works live via server-allowlisted APIs.
            </p>
          </div>
          {fetchedAt && (
            <span className="text-[11px] font-mono text-slate-400 tabular-nums">
              Synced: {fetchedAt.slice(0, 19).replace('T', ' ')} UTC
            </span>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadDiscovery(true);
          }}
          className="grid grid-cols-1 md:grid-cols-12 gap-2.5"
        >
          <div className="md:col-span-5 relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={queryText}
              onChange={(e) => setQueryText(e.target.value)}
              placeholder="Search live repos, papers, topics (e.g. solid state electrolyte, zkVM, ROS 2)..."
              className="w-full glass-input rounded-xl pl-9 pr-3 py-2 text-xs text-white"
            />
          </div>
          <select
            value={domainFilter}
            onChange={(e) => setDomainFilter(e.target.value)}
            className="md:col-span-3 glass-input rounded-xl px-3 py-2 text-xs text-white cursor-pointer"
          >
            <option value="">All 24 Technology Domains</option>
            {UNIVERSE_DOMAINS.map((d) => (
              <option key={d.id} value={d.id}>
                {d.number}. {d.title}
              </option>
            ))}
          </select>
          <select
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value as 'all' | 'github' | 'arxiv' | 'openalex')}
            className="md:col-span-2 glass-input rounded-xl px-3 py-2 text-xs text-white cursor-pointer"
          >
            <option value="all">All Sources</option>
            <option value="github">GitHub Repos</option>
            <option value="arxiv">arXiv Preprints</option>
            <option value="openalex">OpenAlex Works</option>
          </select>
          <button
            type="submit"
            disabled={loading}
            className="md:col-span-2 theme-btn-primary inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{loading ? 'Fetching...' : 'Discover Live'}</span>
          </button>
        </form>

        {warnings.length > 0 && (
          <div className="text-xs text-amber-300 space-y-1">
            {warnings.map((w, i) => (
              <div key={i}>Notice: {w}</div>
            ))}
          </div>
        )}
        {errorMsg && <div className="text-xs text-rose-300">{errorMsg}</div>}
      </div>

      {items.length === 0 && !loading ? (
        <div className="glass-panel rounded-2xl p-8 text-center text-sm text-slate-400">
          No live items matched your search filters. Try broader keywords or switch source to All Sources.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {items.map((item) => {
            const bookmarked = isBookmarked('discovery', item.id);
            const hydrating = hydratingId === item.id;
            return (
              <div key={item.id} className="glass-panel rounded-2xl p-4 flex flex-col justify-between gap-3">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
                    <span className="uppercase tracking-wider text-sky-300">
                      {item.source} · {item.metricLabel || item.domainHint}
                    </span>
                    <span className="tabular-nums">{item.publishedOrUpdated || 'Live'}</span>
                  </div>
                  <h4 className="text-sm font-semibold text-white leading-snug">{item.title}</h4>
                  <div className="text-[11px] text-slate-400 truncate">By {item.authorsOrOwner}</div>
                  <p className="text-xs text-slate-300 leading-relaxed line-clamp-3">{item.summary}</p>
                  {item.tags.length > 0 && (
                    <div className="text-[11px] font-mono text-slate-400">
                      {item.tags.join(' · ')}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--theme-border)]">
                  <div className="flex items-center gap-2">
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-sky-300 hover:text-sky-200"
                    >
                      <span>Open Source</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    <button
                      type="button"
                      onClick={() =>
                        toggleItemBookmark({
                          targetType: 'discovery',
                          targetId: item.id,
                          title: item.title,
                          phaseId: item.source,
                        })
                      }
                      className={`p-1.5 rounded-lg glass-subpanel cursor-pointer ${
                        bookmarked ? 'text-amber-300' : 'text-slate-400 hover:text-white'
                      }`}
                      title={bookmarked ? 'Remove bookmark' : 'Bookmark discovery'}
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        openTutorWithPrompt(
                          `Analyze this live ${item.source} discovery honestly: "${item.title}" (${item.authorsOrOwner}). Summary: ${item.summary}. What problem does it tackle, what prerequisites are needed, and what remains unproven?`
                        )
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg glass-subpanel text-xs text-slate-300 hover:text-white cursor-pointer"
                    >
                      <Bot className="w-3.5 h-3.5" />
                      <span>Ask AI</span>
                    </button>
                    <button
                      type="button"
                      disabled={hydrating}
                      onClick={() => handleOpenAsTechPage(item)}
                      className="theme-btn-primary inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer disabled:opacity-60"
                    >
                      <Sparkles className={`w-3.5 h-3.5 ${hydrating ? 'animate-spin' : ''}`} />
                      <span>{hydrating ? 'Building Page...' : 'Study as Tech Page'}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
