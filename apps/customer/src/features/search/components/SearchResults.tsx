import { motion } from '@repo/ui/motion';
import Link from 'next/link';
import { useMemo, useCallback, useRef } from 'react';
import type { RestaurantWithMenu } from '../hooks/useSearch';
import { useBottomNav } from '@/features/navigation/context/BottomNavContext';
import { MagazineLayout8Shimmer, InfiniteScrollContainer, PullToRefresh } from '@repo/ui';
import { useInfiniteScroll, useScrollVisibility } from '@repo/hooks';
import MagazineLayout1 from './layouts/MagazineLayout1';
import MagazineLayout2 from './layouts/MagazineLayout2';
import MagazineLayout3 from './layouts/MagazineLayout3';
import MagazineLayout4 from './layouts/MagazineLayout4';
import MagazineLayout5 from './layouts/MagazineLayout5';
import MagazineLayout6 from './layouts/MagazineLayout6';
import MagazineLayout7 from './layouts/MagazineLayout7';
import MagazineLayout8 from './layouts/MagazineLayout8';
import MagazineLayout9 from './layouts/MagazineLayout9';
import MagazineLayout10 from './layouts/MagazineLayout10';
import MagazineLayout11 from './layouts/MagazineLayout11';
import { EmptyState } from '@/components/ui/EmptyState';
import { Search, Sparkles } from '@repo/ui/icons';

interface Props {
  results: RestaurantWithMenu[];
  searchQuery: string;
  isLoading?: boolean;
  filters?: {
    minPrice: number;
    maxPrice: number;
    sort: string;
    category: string | null;
  };
  // Pagination props
  isLoadingMore?: boolean;
  hasMore?: boolean;
  onLoadMore?: () => void;
  totalResults?: number;
  onShowRecommendations?: () => void;
  onRefresh?: () => Promise<void>;
}

export default function SearchResults({
  results,
  searchQuery,
  isLoading = false,
  filters,
  isLoadingMore = false,
  hasMore = false,
  onLoadMore,
  totalResults,
  onShowRecommendations,
  onRefresh,
}: Props) {
  const { setIsVisible } = useBottomNav();
  const containerRef = useRef<HTMLDivElement>(null);

  // Use reusable infinite scroll hook
  const { sentinelRef } = useInfiniteScroll({
    hasMore,
    isLoadingMore,
    isLoading,
    onLoadMore: onLoadMore || (() => { }),
    rootMargin: '400px',
    enabled: !!onLoadMore,
  });

  // Use reusable scroll visibility hook
  useScrollVisibility({
    hideThreshold: 100,
    containerRef,
    onVisibilityChange: (visible) => {
      setIsVisible(visible);
      // Dispatch event for other components (like header)
      window.dispatchEvent(new CustomEvent('searchHeaderVisibility', {
        detail: { visible }
      }));
    },
  });

  // Client-side filtering logic
  const filteredResults = useMemo(() => {
    return results.filter(item => {

      // Price Filter
      if (filters && (filters.minPrice > 0 || filters.maxPrice < 500000)) {
        const min = filters.minPrice || 0;
        const max = filters.maxPrice || Infinity;
        const dishes = item.dishes || [];
        if (dishes.length === 0) return true;
        const hasDishInRange = dishes.some(d => d.price >= min && d.price <= max);
        if (!hasDishInRange) return false;
      }

      return true;
    }).sort((a, b) => {
      const sortBy = filters?.sort || 'recommended';
      switch (sortBy) {
        case 'rating':
          return (b.restaurant.rating || 0) - (a.restaurant.rating || 0);
        case 'cheapest':
          const minA = a.dishes?.length ? Math.min(...a.dishes.map(d => d.price)) : 999999;
          const minB = b.dishes?.length ? Math.min(...b.dishes.map(d => d.price)) : 999999;
          return minA - minB;
        case 'bestseller':
          return (b.restaurant.totalOrders || 0) - (a.restaurant.totalOrders || 0);
        case 'nearest':
          return (a.distance || 999) - (b.distance || 999);
        default: return 0;
      }
    });
  }, [results, filters]);

  const renderLayout = useCallback((item: RestaurantWithMenu) => {
    const { restaurant, dishes, menuCategories, layoutType, distance } = item;
    if (!dishes.length) {
      return (
        <Link key={restaurant.id} href={`/restaurants/${restaurant.slug}`} className="block rounded-3xl border border-gray-200 bg-white px-5 py-5 md:px-8">
          <h2 className="font-anton text-2xl text-gray-900">{restaurant.name}</h2>
          {restaurant.description && <p className="mt-2 text-sm text-gray-600">{restaurant.description}</p>}
          <span className="mt-3 inline-block text-sm font-semibold text-gray-900 underline underline-offset-2">Xem nhà hàng</span>
        </Link>
      );
    }
    const props = { restaurant, dishes, menuCategories, distance };

    switch (layoutType) {
      case 1: return <MagazineLayout1 key={restaurant.id} {...props} />;
      case 2: return <MagazineLayout2 key={restaurant.id} {...props} />;
      case 3: return <MagazineLayout3 key={restaurant.id} {...props} />;
      case 4: return <MagazineLayout4 key={restaurant.id} {...props} />;
      case 5: return <MagazineLayout5 key={restaurant.id} {...props} />;
      case 6: return <MagazineLayout6 key={restaurant.id} {...props} />;
      case 7: return <MagazineLayout7 key={restaurant.id} {...props} />;
      case 8: return <MagazineLayout8 key={restaurant.id} {...props} />;
      case 9: return <MagazineLayout9 key={restaurant.id} {...props} />;
      case 10: return <MagazineLayout10 key={restaurant.id} {...props} />;
      case 11: return <MagazineLayout11 key={restaurant.id} {...props} />;
      default: return <MagazineLayout1 key={restaurant.id} {...props} />;
    }
  }, []);

  const displayCount = totalResults || filteredResults.length;

  const EmptyResultState = (
    <div className="py-0">
      <EmptyState
        icon={Search}
        title="No results found"
        description={`Sorry, we couldn't find any results matching "${searchQuery}". Try changing keywords or see recommendations for you.`}
        buttonText="View recommendations"
        buttonIcon={Sparkles}
        onButtonClick={onShowRecommendations}
      />
    </div>
  );

  return (
    <PullToRefresh
      ref={containerRef}
      onRefresh={onRefresh || (async () => { })}
      disabled={!onRefresh || isLoading}
      pullText="Pull to update results"
      releaseText="Release to search again"
      refreshingText="Searching..."
      className="h-screen magazine-scroll"
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
        className="min-h-screen bg-[#F7F7F7] pt-28 md:pt-32 pb-20 px-3 md:px-6"
      >
        <div className="max-w-7xl mx-auto">
          {/* Search header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mb-12 md:mb-20"
          >
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-1 bg-black" />
              <span className="text-[10px] font-anton font-bold text-amber-600 uppercase tracking-[0.4em]">Dispatch Selection</span>
            </div>
            <h1 className="text-5xl md:text-8xl font-anton font-bold text-black mb-4 uppercase tracking-tighter leading-none">
              CURATED<br />DISCOVERIES
            </h1>
            {!isLoading ? (
              <p className="text-xl md:text-2xl text-gray-500 font-medium italic">
                Found <span className="font-anton text-black not-italic px-2 bg-amber-400 rounded-lg">{displayCount}</span> venues
                matching <span className="text-black font-bold">&quot;{searchQuery}&quot;</span>
              </p>
            ) : (
              <p className="text-xl md:text-2xl text-gray-500 font-medium italic">
                Locating matches for <span className="text-black font-bold animate-pulse">&quot;{searchQuery}&quot;</span>...
              </p>
            )}
          </motion.div>

          {/* Results with Infinite Scroll Container */}
          <InfiniteScrollContainer
            sentinelRef={sentinelRef}
            isLoading={isLoading}
            isLoadingMore={isLoadingMore}
            hasMore={hasMore}
            isEmpty={!isLoading && filteredResults.length === 0}
            totalResults={displayCount}
            ShimmerComponent={MagazineLayout8Shimmer}
            initialShimmerCount={3}
            loadMoreShimmerCount={2}
            endMessage={`Showing all ${displayCount} results`}
            EmptyComponent={EmptyResultState}
          >
            {filteredResults.map((item) => renderLayout(item))}
          </InfiniteScrollContainer>
        </div>

        <style jsx>{`
          .magazine-scroll::-webkit-scrollbar { width: 6px; height: 6px; }
          .magazine-scroll::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.2); border-radius: 9999px; }
          .magazine-scroll { scrollbar-width: thin; }
        `}</style>
      </motion.div>
    </PullToRefresh>
  );
}
