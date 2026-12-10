import { useEffect, useRef, useState } from 'react';
import type { SearchResultItem } from '../types';
import { t } from '../i18n';

interface SearchProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  loading: boolean;
  showDropdown: boolean;
  results: SearchResultItem[];
  recentAlbums?: SearchResultItem[];
  onSelectAlbum: (artist: string, albumName: string) => void;
}

export function Search({
  searchTerm,
  onSearchChange,
  loading,
  showDropdown,
  results,
  recentAlbums = [],
  onSelectAlbum,
}: SearchProps) {
  const [isFocused, setIsFocused] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsFocused(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isShowingRecent =
    isFocused && searchTerm.trim() === '' && recentAlbums.length > 0;

  const displayedList = isShowingRecent ? recentAlbums : results;
  const shouldRenderDropdown =
    isShowingRecent || (showDropdown && results.length > 0);

  const handleItemClick = (artist: string, albumName: string) => {
    setIsFocused(false);
    onSelectAlbum(artist, albumName);
  };

  return (
    <div className="search-wrapper" ref={wrapperRef}>
      <h2>{t('searchTitle')}</h2>
      <input
        type="text"
        className="search-input"
        placeholder={t('searchPlaceholder')}
        value={searchTerm}
        onFocus={() => setIsFocused(true)}
        onChange={(e) => onSearchChange(e.target.value)}
      />

      {loading && <p className="search-loading">{t('searching')}</p>}

      {shouldRenderDropdown && (
        <ul className="results-list">
          {isShowingRecent && (
            <li className="results-section-header">
              {t('recentAlbumsTitle') || 'Tocados recentemente'}
            </li>
          )}

          {displayedList.map((album, idx) => (
            <li
              key={`${album.artist}-${album.name}-${idx}`}
              className="result-item"
              onClick={() => handleItemClick(album.artist, album.name)}
            >
              <img src={album.imageUrl} alt="" className="result-image" />
              <span>
                <strong>{album.name}</strong> — {album.artist}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}