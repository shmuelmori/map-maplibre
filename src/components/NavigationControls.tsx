import { ChevronLeft, ChevronRight, MapPin } from 'lucide-react';

interface Props {
  currentIndex: number;
  total: number;
  canGoPrev: boolean;
  canGoNext: boolean;
  onPrev: () => void;
  onNext: () => void;
}

export function NavigationControls({
  currentIndex,
  total,
  canGoPrev,
  canGoNext,
  onPrev,
  onNext,
}: Props) {
  if (total === 0) {
    return (
      <div className="flex items-center gap-2 bg-white/90 backdrop-blur rounded-xl px-4 py-2.5 shadow-lg text-gray-500 text-sm">
        <MapPin size={16} />
        <span>No route yet — create one on the Editor page</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 bg-white/90 backdrop-blur rounded-xl px-4 py-2.5 shadow-lg">
      <button
        onClick={onPrev}
        disabled={!canGoPrev}
        className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        aria-label="Previous waypoint"
      >
        <ChevronLeft size={20} />
      </button>

      <span className="text-sm font-semibold text-gray-700 min-w-[96px] text-center">
        Waypoint {currentIndex + 1} / {total}
      </span>

      <button
        onClick={onNext}
        disabled={!canGoNext}
        className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        aria-label="Next waypoint"
      >
        <ChevronRight size={20} />
      </button>
    </div>
  );
}
