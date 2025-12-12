import React, { useState } from 'react';
import { Search, FolderOpen, Youtube, Music, X } from 'lucide-react';
import { Track } from '../../types';

interface TrackLoaderModalProps {
    isOpen: boolean;
    onClose: () => void;
    onLoadTrack: (track: Track) => void;
}

// @ts-ignore
import * as mm from 'music-metadata-browser';

export const TrackLoaderModal: React.FC<TrackLoaderModalProps> = ({ isOpen, onClose, onLoadTrack }) => {
    // 1. All Hooks must be at the top level, unconditional
    const [activeTab, setActiveTab] = useState<'local' | 'youtube'>('local');
    const [searchQuery, setSearchQuery] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [searchResults, setSearchResults] = useState<Track[]>([]);

    // 2. Early return AFTER hooks
    if (!isOpen) return null;

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // 1. Extract Metadata
        let title = file.name.replace(/\.[^/.]+$/, "");
        let artist = 'Local File';
        let coverUrl: string | undefined;
        let bpm = 120;

        try {
            console.log('Starting metadata parse for:', file.name);
            const metadata = await mm.parseBlob(file);
            console.log('Metadata result:', metadata);

            if (metadata.common.title) title = metadata.common.title;
            if (metadata.common.artist) artist = metadata.common.artist;
            if (metadata.common.bpm) bpm = metadata.common.bpm;

            if (metadata.common.picture && metadata.common.picture.length > 0) {
                console.log('Picture found in tags');
                const pic = metadata.common.picture[0];
                const blob = new Blob([pic.data as any], { type: pic.format });
                coverUrl = URL.createObjectURL(blob);
                console.log('Generated Cover URL:', coverUrl);
            } else {
                console.log('No picture found in metadata');
            }
        } catch (error) {
            console.warn('Metadata parsing failed:', error);
        }

        // 2. Get Duration via Audio Element
        const url = URL.createObjectURL(file);
        const audio = new Audio(url);

        audio.onloadedmetadata = () => {
            const track: Track = {
                id: crypto.randomUUID(),
                title,
                artist,
                duration: Math.round(audio.duration) || 0,
                bpm,
                cover: coverUrl,
                source: 'local',
                url: url
            };
            onLoadTrack(track);
            onClose();
        };
    };

    const handleYouTubeSearch = async () => {
        if (!searchQuery) return;

        setIsLoading(true);
        try {
            const response = await fetch(`http://localhost:3001/search?q=${encodeURIComponent(searchQuery)}`);
            const data = await response.json();

            // Map backend results to Track interface
            const tracks: Track[] = data.map((item: any) => ({
                id: item.id,
                title: item.title,
                artist: item.artist,
                duration: item.duration,
                bpm: 128,
                cover: item.thumbnail,
                source: 'youtube',
                url: item.url
            }));

            setSearchResults(tracks);
        } catch (error) {
            console.error('Search failed:', error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <div className="w-full max-w-md bg-dj-panel border border-white/10 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 flex flex-col max-h-[80vh]">

                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-white/5 bg-white/5 shrink-0">
                    <h3 className="text-white font-display font-bold text-lg">Load Track</h3>
                    <button onClick={onClose} className="p-1 hover:bg-white/10 rounded-full transition-colors">
                        <X size={20} className="text-gray-400" />
                    </button>
                </div>

                {/* Tabs */}
                <div className="flex p-2 gap-2 bg-dj-dark/50 shrink-0">
                    <button
                        onClick={() => setActiveTab('local')}
                        className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'local' ? 'bg-dj-accent/20 text-dj-accent border border-dj-accent/20' : 'text-gray-400 hover:text-white'}`}
                    >
                        <FolderOpen size={16} /> Local File
                    </button>
                    <button
                        onClick={() => setActiveTab('youtube')}
                        className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'youtube' ? 'bg-red-500/20 text-red-500 border border-red-500/20' : 'text-gray-400 hover:text-white'}`}
                    >
                        <Youtube size={16} /> YouTube
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 overflow-y-auto min-h-0 flex-1">
                    {activeTab === 'local' ? (
                        <div className="border-2 border-dashed border-white/10 rounded-xl p-8 flex flex-col items-center justify-center text-center hover:border-dj-accent/50 hover:bg-white/5 transition-all group cursor-pointer relative h-full">
                            <input
                                type="file"
                                accept="audio/*"
                                onChange={handleFileChange}
                                className="absolute inset-0 opacity-0 cursor-pointer"
                            />
                            <div className="p-4 bg-dj-accent/10 rounded-full mb-3 group-hover:scale-110 transition-transform">
                                <Music size={32} className="text-dj-accent" />
                            </div>
                            <p className="text-white font-medium mb-1">Click to browse</p>
                            <p className="text-gray-500 text-xs">Supports MP3, WAV, FLAC</p>
                        </div>
                    ) : (
                        <div className="space-y-4 h-full flex flex-col">
                            <div className="relative shrink-0">
                                <input
                                    type="text"
                                    placeholder="Search YouTube..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full bg-dj-dark border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white placeholder-gray-500 focus:outline-none focus:border-red-500/50 transition-colors"
                                    onKeyDown={(e) => e.key === 'Enter' && handleYouTubeSearch()}
                                />
                                <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                            </div>

                            <button
                                onClick={handleYouTubeSearch}
                                disabled={isLoading}
                                className="w-full bg-red-600 hover:bg-red-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-3 rounded-xl transition-colors flex items-center justify-center gap-2 shrink-0"
                            >
                                {isLoading ? 'Searching...' : 'Search'}
                            </button>

                            {/* Results List */}
                            {searchResults.length > 0 && (
                                <div className="space-y-2 overflow-y-auto flex-1 pr-1">
                                    {searchResults.map((track) => (
                                        <div
                                            key={track.id}
                                            onClick={() => {
                                                onLoadTrack(track);
                                                onClose();
                                            }}
                                            className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/10 cursor-pointer group transition-colors"
                                        >
                                            <div className="size-10 rounded overflow-hidden shrink-0">
                                                <img src={track.cover} alt={track.title} className="w-full h-full object-cover" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h4 className="text-white font-medium text-sm truncate group-hover:text-red-400 transition-colors">{track.title}</h4>
                                                <p className="text-gray-500 text-xs truncate">{track.artist}</p>
                                            </div>
                                            <span className="text-gray-600 text-xs font-mono">
                                                {Math.floor(track.duration / 60)}:{(track.duration % 60).toString().padStart(2, '0')}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
