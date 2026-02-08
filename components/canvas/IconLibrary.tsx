"use client";

import { useState, useMemo } from 'react';

interface IconSelection {
  name: string;
  category: string;
  emoji?: string;
}

interface IconLibraryProps {
  onSelectIcon: (icon: IconSelection) => void;
  onClose: () => void;
}

// Icon categories with Remix icons and emojis
const iconCategories = {
  basic: {
    name: 'Basic',
    icons: [
      'ri-star-line', 'ri-heart-line', 'ri-heart-fill', 'ri-sun-line', 'ri-moon-line',
      'ri-cloud-line', 'ri-cloudy-line', 'ri-rainy-line', 'ri-thunderstorms-line',
      'ri-snowy-line', 'ri-mist-line', 'ri-windy-line', 'ri-drag-move-line',
      'ri-focus-line', 'ri-fullscreen-line', 'ri-fullscreen-exit-line',
      'ri-layout-line', 'ri-layout-grid-line', 'ri-layout-masonry-line',
      'ri-menu-line', 'ri-menu-unfold-line', 'ri-menu-fold-line',
      'ri-add-line', 'ri-subtract-line', 'ri-close-line', 'ri-check-line',
      'ri-more-line', 'ri-more-2-line', 'ri-more-fill',
      'ri-search-line', 'ri-search-eye-line',
      'ri-upload-line', 'ri-download-line', 'ri-download-2-line',
      'ri-refresh-line', 'ri-refresh-circle-line', 'ri-loop-left-line', 'ri-loop-right-line',
    ],
    emojis: ['⭐', '❤️', '☀️', '🌙', '☁️', '🌧️', '⛈️', '❄️', '🌫️', '💨']
  },
  arrows: {
    name: 'Arrows',
    icons: [
      'ri-arrow-up-line', 'ri-arrow-down-line', 'ri-arrow-left-line', 'ri-arrow-right-line',
      'ri-arrow-up-circle-line', 'ri-arrow-down-circle-line', 'ri-arrow-left-circle-line', 'ri-arrow-right-circle-line',
      'ri-arrow-left-up-line', 'ri-arrow-left-down-line', 'ri-arrow-right-up-line', 'ri-arrow-right-down-line',
      'ri-corner-down-left-line', 'ri-corner-down-right-line', 'ri-corner-left-up-line', 'ri-corner-right-up-line',
      'ri-corner-left-down-line', 'ri-corner-right-down-line',
      'ri-arrow-go-back-line', 'ri-arrow-go-forward-line', 'ri-arrow-left-right-line', 'ri-arrow-up-down-line',
      'ri-swap-line', 'ri-swap-box-line', 'ri-drag-move-2-line',
      'ri-crosshair-line', 'ri-cursor-line', 'ri-mouse-line',
      'ri-navigate-line', 'ri-compass-line', 'ri-compass-discover-line',
      'ri-pinyin-input', 'ri-input-cursor-move',
    ],
    emojis: ['⬆️', '⬇️', '⬅️', '➡️', '↗️', '↘️', '↙️', '↖️', '🔄', '🎯']
  },
  shapes: {
    name: 'Shapes',
    icons: [
      'ri-checkbox-blank-line', 'ri-checkbox-blank-circle-line', 'ri-checkbox-blank-square-line',
      'ri-checkbox-line', 'ri-checkbox-circle-line', 'ri-checkbox-indeterminate-line',
      'ri-radio-button-line', 'ri-toggle-line', 'ri-toggle-fill',
      'ri-shape-line', 'ri-shape-fill', 'ri-shapes-line',
      'ri-triangle-line', 'ri-polygon-line', 'ri-diamond-line', 'ri-pentagon-line', 'ri-hexagon-line',
      'ri-square-line', 'ri-circle-line', 'ri-oval-line',
      'ri-corner-right-up-line', 'ri-corner-left-up-line',
      'ri-add-circle-line', 'ri-subtract-circle-line',
      'ri-record-circle-line', 'ri-checkbox-indeterminate-fill',
    ],
    emojis: ['⬜', '⭕', '🔶', '🔷', '🔺', '🔻', '💠', '◼️', '◻️', '♦️']
  },
  festival: {
    name: 'Festival',
    icons: [
      'ri-sparkling-line', 'ri-sparkling-fill', 'ri-fire-line', 'ri-fire-fill',
      'ri-lamp-line', 'ri-lamp-fill', 'ri-lightbulb-line', 'ri-lightbulb-flash-line',
      'ri-candle-line', 'ri-fireworks-line', 'ri-fireworks-fill', 'ri-bomb-line',
      'ri-magic-line', 'ri-magic-fill', 'ri-wand-line', 'ri-wand-magic-line',
      'ri-star-smile-line', 'ri-star-smile-fill', 'ri-star-line', 'ri-star-fill',
      'ri-moon-line', 'ri-moon-clear-line', 'ri-sun-line', 'ri-sun-cloudy-line',
      'ri-cloud-line', 'ri-rainy-line', 'ri-thunderstorms-line', 'ri-snowy-line',
      'ri-leaf-line', 'ri-leaf-fill', 'ri-seedling-line', 'ri-seedling-fill',
      'ri-flower-line', 'ri-flower-fill', 'ri-tree-line', 'ri-tree-fill',
      'ri-heart-line', 'ri-heart-fill', 'ri-love-line', 'ri-love-fill',
      'ri-balloon-line', 'ri-balloon-fill', 'ri-party-line', 'ri-celebration-line',
      'ri-gift-line', 'ri-gift-fill', 'ri-gift-2-line', 'ri-gift-2-fill',
      'ri-cake-line', 'ri-cake-2-line', 'ri-bucket-line', 'ri-bucket-fill',
      'ri-sword-line', 'ri-shield-line', 'ri-shield-fill', 'ri-bowtie-line',
      'ri-ribbon-line', 'ri-ribbon-fill', 'ri-medal-line', 'ri-medal-fill',
      'ri-trophy-line', 'ri-trophy-fill', 'ri-cup-line', 'ri-cup-fill',
      'ri-dv-line', 'ri-album-line', 'ri-disc-line', 'ri-disc-fill',
      'ri-mv-line', 'ri-music-line', 'ri-music-fill', 'ri-volume-up-line',
    ],
    emojis: ['🪔', '🧨', '🎆', '🎇', '✨', '🌟', '💫', '🎄', '🎋', '🏮', '🕯️', '🧧', '🎃', '👻', '🎭', '🎪']
  },
  diwali: {
    name: 'Diwali',
    icons: [
      'ri-fire-line', 'ri-fire-fill', 'ri-lamp-line', 'ri-lamp-fill',
      'ri-lightbulb-line', 'ri-lightbulb-flash-line', 'ri-candle-line',
      'ri-star-line', 'ri-star-fill', 'ri-star-smile-line', 'ri-star-smile-fill',
      'ri-moon-line', 'ri-moon-clear-line', 'ri-sun-line',
      'ri-flower-line', 'ri-flower-fill', 'ri-leaf-line', 'ri-leaf-fill',
      'ri-sparkling-line', 'ri-sparkling-fill', 'ri-magic-line', 'ri-magic-fill',
      'ri-gift-line', 'ri-gift-fill', 'ri-gift-2-line', 'ri-gift-2-fill',
      'ri-heart-line', 'ri-heart-fill', 'ri-love-line', 'ri-love-fill',
      'ri-balloon-line', 'ri-balloon-fill', 'ri-party-line', 'ri-celebration-line',
      'ri-rhythm-line', 'ri-dv-line', 'ri-album-line', 'ri-music-line', 'ri-music-fill',
      'ri-medal-line', 'ri-medal-fill', 'ri-trophy-line', 'ri-trophy-fill',
    ],
    emojis: ['🪔', '🧨', '🕯️', '🌟', '✨', '💫', '🎇', '🎆', '🧧', '🏮', '🎁', '❤️', '🎵', '🏆']
  },
  holi: {
    name: 'Holi',
    icons: [
      'ri-drop-line', 'ri-drop-fill', 'ri-water-flash-line', 'ri-water-flash-fill',
      'ri-paint-line', 'ri-paint-fill', 'ri-brush-line', 'ri-brush-4-line',
      'ri-splash-line', 'ri-splash-fill', 'ri-cloud-line', 'ri-cloudy-line',
      'ri-rainbow-line', 'ri-rainy-line', 'ri-thunderstorms-line',
      'ri-flower-line', 'ri-flower-fill', 'ri-seedling-line', 'ri-seedling-fill',
      'ri-leaf-line', 'ri-leaf-fill', 'ri-emotion-line', 'ri-emotion-happy-line',
      'ri-heart-line', 'ri-heart-fill', 'ri-love-line', 'ri-love-fill',
      'ri-balloon-line', 'ri-balloon-fill', 'ri-party-line', 'ri-celebration-line',
      'ri-sparkling-line', 'ri-sparkling-fill', 'ri-magic-line', 'ri-magic-fill',
      'ri-palette-line', 'ri-palette-fill', 'ri-contrast-line', 'ri-contrast-fill',
      'ri-contrast-drop-line', 'ri-contrast-drop-2-line',
    ],
    emojis: ['🎨', '🌈', '💜', '💛', '💚', '❤️', '🧡', '💙', '�喷', '🫧', '🌸', '🌺']
  },
  christmas: {
    name: 'Christmas',
    icons: [
      'ri-tree-line', 'ri-tree-fill', 'ri-star-line', 'ri-star-fill', 'ri-star-smile-line', 'ri-star-smile-fill',
      'ri-gift-line', 'ri-gift-fill', 'ri-gift-2-line', 'ri-gift-2-fill',
      'ri-snowy-line', 'ri-snowflake-line', 'ri-blizzard-line',
      'ri-sun-line', 'ri-moon-line', 'ri-moon-clear-line',
      'ri-candy-line', 'ri-candy-fill', 'ri-walk-line', 'ri-sledding-line',
      'ri-home-heart-line', 'ri-home-4-line', 'ri-home-4-fill',
      'ri-heart-line', 'ri-heart-fill', 'ri-love-line', 'ri-love-fill',
      'ri-emotion-line', 'ri-emotion-happy-line', 'ri-emotion-laugh-line',
      'ri-balloon-line', 'ri-balloon-fill', 'ri-party-line', 'ri-celebration-line',
      'ri-sparkling-line', 'ri-sparkling-fill', 'ri-magic-line', 'ri-magic-fill',
      'ri-sword-line', 'ri-shield-line', 'ri-shield-fill', 'ri-bowtie-line',
      'ri-snowy-line', 'ri-door-line', 'ri-door-fill', 'ri-window-line',
      'ri-christmas-tree-line', 'ri-boxing-line', 'ri-shirt-line', 'ri-shirt-fill',
    ],
    emojis: ['🎄', '🎅', '🎁', '⭐', '❄️', '☃️', '🔔', '🕯️', '🧦', '🍪', '🥛', '🦌', '⛄', '🎶']
  },
  celebration: {
    name: 'Celebration',
    icons: [
      'ri-celebration-line', 'ri-party-line', 'ri-balloon-line', 'ri-balloon-fill',
      'ri-cake-line', 'ri-cake-2-line', 'ri-cake-3-line',
      'ri-fireworks-line', 'ri-fireworks-fill', 'ri-sparkling-line', 'ri-sparkling-fill',
      'ri-trophy-line', 'ri-trophy-fill', 'ri-medal-line', 'ri-medal-fill',
      'ri-cup-line', 'ri-cup-fill', 'ri-first-aid-kit-line', 'ri-first-aid-kit-fill',
      'ri-thumb-up-line', 'ri-thumb-up-fill', 'ri-thumb-down-line', 'ri-thumb-down-fill',
      'ri-handbag-line', 'ri-handbag-fill', 'ri-suitcase-line', 'ri-suitcase-fill',
      'ri-plane-line', 'ri-plane-fill', 'ri-car-line', 'ri-car-fill',
      'ri-star-line', 'ri-star-fill', 'ri-star-smile-line', 'ri-star-smile-fill',
      'ri-heart-line', 'ri-heart-fill', 'ri-love-line', 'ri-love-fill',
      'ri-magic-line', 'ri-magic-fill', 'ri-wand-line', 'ri-wand-magic-line',
      'ri-confetti-line', 'ri-article-line', 'ri-newspaper-line',
    ],
    emojis: ['🎉', '🎊', '🎈', '🎂', '🎁', '🏆', '⭐', '👏', '🎵', '💃', '🕺', '🥳']
  },
  decorative: {
    name: 'Decorative',
    icons: [
      'ri-corner-up-left-line', 'ri-corner-up-right-line', 'ri-corner-down-left-line', 'ri-corner-down-right-line',
      'ri-broadcaster-line', 'ri-broadcaster-fill', 'ri-online-line', 'ri-notification-3-line',
      'ri-notification-3-fill', 'ri-notification-badge-line', 'ri-notification-badge-fill',
      'ri-archive-line', 'ri-archive-fill', 'ri-archive-drawer-line', 'ri-archive-drawer-fill',
      'ri-inbox-line', 'ri-inbox-fill', 'ri-inbox-archive-line', 'ri-inbox-unarchive-line',
      'ri-temp-hot-line', 'ri-temp-cold-line', 'ri-celsius-line', 'ri-fahrenheit-line',
      'ri-anguish-line', 'ri-bear-smile-line', 'ri-bullhorn-line', 'ri-bulb-line',
      'ri-bulb-fill', 'ri-battery-2-line', 'ri-battery-2-fill', 'ri-battery-low-line',
      'ri-flashlight-line', 'ri-flashlight-fill', 'ri-toggle-line', 'ri-toggle-fill',
      'ri-dv-line', 'ri-dv-fill', 'ri-album-line', 'ri-album-fill', 'ri-record-circle-line',
      'ri-mv-line', 'ri-music-line', 'ri-music-fill', 'ri-volume-up-line', 'ri-volume-up-fill',
      'ri-headphone-line', 'ri-headphone-fill', 'ri-hq-line', 'ri-hd-line',
      'ri-rewind-line', 'ri-rewind-fill', 'ri-speed-line', 'ri-speed-up-line',
      'ri-skip-back-line', 'ri-skip-back-fill', 'ri-skip-forward-line', 'ri-skip-forward-fill',
      'ri-repeat-line', 'ri-repeat-2-line', 'ri-repeat-3-line', 'ri-shuffle-line',
      'ri-order-play-line', 'ri-play-line', 'ri-play-fill', 'ri-pause-line', 'ri-pause-fill',
      'ri-stop-line', 'ri-stop-fill', 'ri-eject-line', 'ri-eject-fill',
    ],
    emojis: ['🎀', '🎗️', '🎟️', '🎫', '🎖️', '🏅', '🎖️', '📜', '📯', '🔮', '💎', '👑', '⚜️', '🔱']
  },
  symbols: {
    name: 'Symbols',
    icons: [
      'ri-notification-line', 'ri-notification-fill', 'ri-notification-2-line', 'ri-notification-2-fill',
      'ri-error-warning-line', 'ri-error-warning-fill', 'ri-error-circle-line', 'ri-error-circle-fill',
      'ri-information-line', 'ri-information-fill', 'ri-question-line', 'ri-question-fill',
      'ri-checkbox-circle-line', 'ri-checkbox-circle-fill', 'ri-close-circle-line', 'ri-close-circle-fill',
      'ri-check-line', 'ri-check-double-line', 'ri-check-fill', 'ri-checkbox-line',
      'ri-add-line', 'ri-subtract-line', 'ri-multiply-line', 'ri-divide-line',
      'ri-percent-line', 'ri-percentage-line', 'ri-currency-line', 'ri-currency-fill',
      'ri-at-line', 'ri-hashtag-line', 'ri-hashtag', 'ri-at-fill',
      'ri-emoji-sticker-line', 'ri-sticker-line', 'ri-sticker-fill', 'ri-command-line',
      'ri-ctrl-line', 'ri-alt-line', 'ri-shift-line', 'ri-capsule-line',
      'ri-capsule-fill', 'ri-loading-3-line', 'ri-loader-2-line', 'ri-loader-line',
      'ri-external-link-line', 'ri-external-link-fill', 'ri-link', 'ri-link-unlink',
      'ri-share-line', 'ri-share-fill', 'ri-share-forward-line', 'ri-share-forward-box-line',
      'ri-connect-line', 'ri-logout-box-line', 'ri-login-box-line', 'ri-logout-circle-line',
      'ri-login-circle-line', 'ri-add-box-line', 'ri-add-circle-line', 'ri-subtract-box-line',
      'ri-close-box-line', 'ri-close-fill', 'ri-checkbox-indeterminate-line', 'ri-checkbox-indeterminate-fill',
    ],
    emojis: ['💯', '❓', '❗', '✅', '❌', '➕', '➖', '✖️', '➗', 'ℹ️', '🔗', '📢', '📣']
  },
};

export default function IconLibrary({ onSelectIcon, onClose }: IconLibraryProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('basic');
  const [showEmojiOnly, setShowEmojiOnly] = useState(false);

  // Get current category icons
  const currentCategory = iconCategories[activeCategory as keyof typeof iconCategories] || iconCategories.basic;

  // Filter icons based on search
  const filteredIcons = useMemo(() => {
    let icons = currentCategory.icons;
    let emojis = currentCategory.emojis || [];

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      icons = icons.filter(icon => icon.toLowerCase().includes(query));
      emojis = emojis.filter(emoji => emoji.toLowerCase().includes(query));
    }

    return { icons, emojis };
  }, [currentCategory, searchQuery]);

  // Get all icons from all categories for search
  const allIcons = useMemo(() => {
    const result: IconSelection[] = [];
    Object.entries(iconCategories).forEach(([category, data]) => {
      data.icons.forEach(icon => {
        result.push({ name: icon, category });
      });
      data.emojis?.forEach(emoji => {
        result.push({ name: emoji, emoji, category });
      });
    });
    return result;
  }, []);

  // Search across all icons
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const query = searchQuery.toLowerCase();
    return allIcons.filter(item => {
      if (item.emoji) {
        return item.emoji.toLowerCase().includes(query);
      }
      return item.name.toLowerCase().includes(query) || 
             iconCategories[item.category as keyof typeof iconCategories]?.name.toLowerCase().includes(query);
    }).slice(0, 20);
  }, [searchQuery, allIcons]);

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-gray-900 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-gray-700 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center">
              <i className="ri-emotion-line text-xl text-purple-400"></i>
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Icon Library</h2>
              <p className="text-xs text-gray-400">Select an icon to add to your canvas</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-800 text-gray-400 transition-colors"
          >
            <i className="ri-close-line text-lg"></i>
          </button>
        </div>

        {/* Search */}
        <div className="p-4 border-b border-gray-700 flex-shrink-0">
          <div className="relative">
            <i className="ri-search-line absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"></i>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search icons..."
              className="w-full pl-12 pr-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 transition-colors"
            />
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden flex">
          {/* Category Sidebar */}
          <div className="w-48 bg-gray-800/50 border-r border-gray-700 p-3 overflow-y-auto">
            <div className="space-y-1">
              {Object.entries(iconCategories).map(([key, category]) => (
                <button
                  key={key}
                  onClick={() => setActiveCategory(key)}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                    activeCategory === key
                      ? 'bg-purple-500/20 text-purple-300'
                      : 'text-gray-400 hover:bg-gray-700 hover:text-gray-300'
                  }`}
                >
                  <i className={`${key === 'basic' ? 'ri-apps-line' : 
                    key === 'arrows' ? 'ri-arrow-right-line' : 
                    key === 'shapes' ? 'ri-shape-line' : 
                    key === 'festival' ? 'ri-sparkling-line' :
                    key === 'diwali' ? 'ri-fire-line' :
                    key === 'holi' ? 'ri-drop-line' :
                    key === 'christmas' ? 'ri-tree-line' :
                    key === 'celebration' ? 'ri-celebration-line' :
                    key === 'decorative' ? 'ri-corner-up-left-line' :
                    'ri-notification-line'} text-lg`}></i>
                  <span className="text-sm">{category.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Icon Grid */}
          <div className="flex-1 p-4 overflow-y-auto">
            {searchQuery ? (
              // Search Results
              <div className="space-y-4">
                <div className="text-sm text-gray-400">
                  Search results for "{searchQuery}"
                </div>
                <div className="grid grid-cols-8 gap-2">
                  {searchResults.map((result, index) => (
                    <button
                      key={index}
                      onClick={() => onSelectIcon(result)}
                      className="aspect-square flex items-center justify-center bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors group"
                    >
                      {result.emoji ? (
                        <span className="text-2xl">{result.emoji}</span>
                      ) : (
                        <i className={`${result.name} text-2xl text-gray-400 group-hover:text-white transition-colors`}></i>
                      )}
                    </button>
                  ))}
                </div>
                {searchResults.length === 0 && (
                  <div className="text-center text-gray-500 py-8">
                    <i className="ri-search-line text-4xl mb-2"></i>
                    <p>No icons found</p>
                  </div>
                )}
              </div>
            ) : (
              // Category Icons
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-400">{currentCategory.name} Icons</span>
                  <span className="text-xs text-gray-500">{filteredIcons.icons.length + (filteredIcons.emojis?.length || 0)} items</span>
                </div>
                
                {/* Icons Grid */}
                <div className="grid grid-cols-8 gap-2">
                  {filteredIcons.icons.map((icon, index) => (
                    <button
                      key={index}
                      onClick={() => onSelectIcon({ name: icon, category: activeCategory })}
                      className="aspect-square flex items-center justify-center bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors group hover:scale-105"
                      title={icon.replace('ri-', '').replace('-line', '').replace('-fill', '')}
                    >
                      <i className={`${icon} text-2xl text-gray-400 group-hover:text-white transition-colors`}></i>
                    </button>
                  ))}
                </div>

                {/* Emojis */}
                {filteredIcons.emojis && filteredIcons.emojis.length > 0 && (
                  <>
                    <div className="flex items-center justify-between pt-4">
                      <span className="text-sm text-gray-400">Emojis</span>
                    </div>
                    <div className="grid grid-cols-10 gap-2">
                      {filteredIcons.emojis.map((emoji, index) => (
                        <button
                          key={index}
                          onClick={() => onSelectIcon({ name: emoji, category: activeCategory, emoji })}
                          className="aspect-square flex items-center justify-center bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors group hover:scale-105 text-xl"
                          title={emoji}
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  </>
                )}

                {filteredIcons.icons.length === 0 && (
                  <div className="text-center text-gray-500 py-8">
                    <i className="ri-inbox-line text-4xl mb-2"></i>
                    <p>No icons in this category</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-700 flex items-center justify-between flex-shrink-0 bg-gray-900/50">
          <div className="text-xs text-gray-500">
            💡 Tip: Use emojis as icons for more variety
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-gray-300 text-sm transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

