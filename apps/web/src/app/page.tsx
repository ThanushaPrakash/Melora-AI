"use client";

import { useEffect, useRef, useState } from "react";

type Song = {
  title: string;
  artist: string;
  color: string;
  icon: string;
  time: string;
  audioSrc: string | null;
  moods: string[];
};

const moods = [
  { name: "Happy", emoji: "☀️", color: "from-yellow-500/30 to-orange-500/10" },
  { name: "Chill", emoji: "🌊", color: "from-cyan-500/30 to-blue-500/10" },
  { name: "Focus", emoji: "🎯", color: "from-violet-500/30 to-indigo-500/10" },
  { name: "Energetic", emoji: "⚡", color: "from-pink-500/30 to-red-500/10" },
  { name: "Romantic", emoji: "💗", color: "from-rose-500/30 to-pink-500/10" },
  { name: "Sad", emoji: "🌧️", color: "from-slate-500/30 to-blue-500/10" },
];

const songs: Song[] = [
  {
    title: "Your Demo Track",
    artist: "Local audio file",
    color: "from-purple-700 to-indigo-950",
    icon: "🎵",
    time: "0:00",
    audioSrc: "/audio/demo-track.mp3",
    moods: ["Chill", "Focus", "Romantic"],
  },
  {
    title: "demo-track2",
    artist: "Local audio file",
    color: "from-amber-500 to-orange-900",
    icon: "🌅",
    time: "3:29",
    audioSrc: "/audio/demo-track2.mp3",
    moods: ["Happy", "Energetic"],
  },
  {
    title: "Ocean Eyes",
    artist: "Billie Eilish",
    color: "from-cyan-600 to-blue-950",
    icon: "🌊",
    time: "3:20",
    audioSrc: null,
    moods: ["Energetic", "Focus"],
  },
  {
  title: "Starboy",
  artist: "The Weeknd",
  color: "from-fuchsia-700 to-purple-950",
  icon: "✨",
  time: "3:50",
  audioSrc: null,
  moods: ["Energetic", "Focus"],
},
];

export default function Home() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const shouldAutoplayRef = useRef(false);

  const [activeMood, setActiveMood] = useState("Chill");
  const [playing, setPlaying] = useState(false);
  const [currentSong, setCurrentSong] = useState<Song>(songs[0]);
  const [activeNav, setActiveNav] = useState("Home");
  const [search, setSearch] = useState("");
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(70);
  const [liked, setLiked] = useState(false);

  const playableSongs = songs.filter(
    (song): song is Song & { audioSrc: string } => Boolean(song.audioSrc)
  );

  const filteredSongs = songs.filter((song) =>
    `${song.title} ${song.artist}`.toLowerCase().includes(search.toLowerCase())
  );

  const moodRecommendations = songs.filter((song) =>
    song.moods.includes(activeMood)
  );

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume / 100;
    }
  }, [volume]);

  // Start a newly selected track only after its audio source is ready.
  useEffect(() => {
    const audio = audioRef.current;

    if (!audio || !currentSong.audioSrc) return;

    audio.pause();

    const startPlayback = () => {
      if (!shouldAutoplayRef.current) return;

      // Clear the flag before calling play so this request is handled once.
      shouldAutoplayRef.current = false;

      audio.play().catch((error: unknown) => {
        if (
          !(error instanceof DOMException && error.name === "AbortError")
        ) {
          console.error("Audio playback failed:", error);
        }
        setPlaying(false);
      });
    };

    if (shouldAutoplayRef.current) {
      if (audio.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA) {
        startPlayback();
      } else {
        audio.addEventListener("canplay", startPlayback, { once: true });

        return () => {
          audio.removeEventListener("canplay", startPlayback);
        };
      }
    }
  }, [currentSong.audioSrc]);

  const formatTime = (seconds: number) => {
    if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
  };

  const handlePlayPause = async () => {
    const audio = audioRef.current;
    if (!audio || !currentSong.audioSrc) return;

    if (audio.paused) {
      // A manual play click takes over from any pending track-selection request.
      shouldAutoplayRef.current = false;

      try {
        await audio.play();
      } catch (error) {
        if (
          !(error instanceof DOMException && error.name === "AbortError")
        ) {
          console.error("Audio playback failed:", error);
        }
        setPlaying(false);
      }
    } else {
      shouldAutoplayRef.current = false;
      audio.pause();
    }
  };

  const handleSongSelect = (song: Song) => {
    const audio = audioRef.current;

    if (!song.audioSrc || !audio) return;

    // Selecting the currently loaded song toggles play/pause.
    if (currentSong.audioSrc === song.audioSrc) {
      if (audio.paused) {
        shouldAutoplayRef.current = false;

        audio.play().catch((error: unknown) => {
          if (
            !(error instanceof DOMException && error.name === "AbortError")
          ) {
            console.error("Audio playback failed:", error);
          }
          setPlaying(false);
        });
      } else {
        shouldAutoplayRef.current = false;
        audio.pause();
      }

      return;
    }

    // The audio element's src is updated by React from currentSong.
    shouldAutoplayRef.current = true;
    setPlaying(false);
    setCurrentSong(song);
    setCurrentTime(0);
    setDuration(0);
  };

  const changeTrack = async (direction: -1 | 1) => {
    if (playableSongs.length < 2) return;

    const currentIndex = playableSongs.findIndex(
      (song) => song.title === currentSong.title
    );
    const nextIndex =
      (currentIndex + direction + playableSongs.length) % playableSongs.length;

    await handleSongSelect(playableSongs[nextIndex]);
  };

  const handleTrackEnded = async () => {
    if (playableSongs.length > 1) {
      await changeTrack(1);
    } else {
      setPlaying(false);
      setCurrentTime(duration);
    }
  };

  return (
    <main className="min-h-screen bg-[#09090f] pb-28 text-white">
      <div className="flex min-h-screen">
        {/* Sidebar */}
        <aside className="hidden w-64 shrink-0 flex-col border-r border-white/10 bg-[#0d0d16] px-6 py-8 md:flex">
          <div className="mb-12 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-600 text-2xl shadow-lg shadow-violet-500/20">
              ♪
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-wide">
                melora<span className="text-violet-400">.</span>
              </h1>
              <p className="text-[10px] tracking-[3px] text-gray-500">
                MUSIC REIMAGINED
              </p>
            </div>
          </div>

          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-gray-500">
            Menu
          </p>
          <nav className="space-y-2">
            {[
              ["⌂", "Home"],
              ["⌕", "Discover"],
              ["♡", "Favourites"],
              ["▤", "Your Library"],
            ].map(([icon, name]) => (
              <button
                key={name}
                onClick={() => setActiveNav(name)}
                className={`flex w-full items-center gap-4 rounded-xl px-4 py-3 text-left transition ${
                  activeNav === name
                    ? "bg-violet-500/15 text-violet-300"
                    : "text-gray-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <span className="text-xl">{icon}</span>
                <span className="text-sm font-medium">{name}</span>
              </button>
            ))}
          </nav>

          <p className="mb-4 mt-12 text-xs font-semibold uppercase tracking-widest text-gray-500">
            Your playlists
          </p>
          <div className="space-y-4 text-sm text-gray-400">
            <p className="cursor-pointer hover:text-white">♡ Daily Mix</p>
            <p className="cursor-pointer hover:text-white">♫ Late Night Vibes</p>
            <p className="cursor-pointer hover:text-white">✦ My Top Tracks</p>
            <button className="text-violet-400 hover:text-violet-300">
              + Create playlist
            </button>
          </div>

          <div className="mt-auto rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-500/15 to-fuchsia-500/5 p-4">
            <div className="mb-2 text-2xl">✧</div>
            <p className="font-semibold">Meet your AI DJ</p>
            <p className="mt-1 text-xs leading-relaxed text-gray-400">
              Let AI discover the soundtrack to your day.
            </p>
            <button className="mt-4 w-full rounded-xl bg-violet-600 py-2 text-xs font-semibold hover:bg-violet-500">
              Explore AI
            </button>
          </div>
        </aside>

        {/* Main content */}
        <section className="min-w-0 flex-1 px-5 py-7 md:px-10 lg:px-12">
          <header className="mb-10 flex flex-wrap items-center justify-between gap-5">
            <div>
              <p className="text-sm text-gray-400">Your world. Your rhythm.</p>
              <h2 className="mt-1 text-3xl font-bold md:text-4xl">
                Feel the <span className="text-violet-400">music.</span>
              </h2>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-3">
                <span className="text-gray-400">⌕</span>
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search music..."
                  className="w-32 bg-transparent text-sm outline-none placeholder:text-gray-500 md:w-48"
                />
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-pink-500 font-bold">
                M
              </div>
            </div>
          </header>

          {/* Hero */}
          <div className="relative mb-12 overflow-hidden rounded-3xl border border-violet-400/20 bg-gradient-to-r from-[#28154b] via-[#21133e] to-[#11101e] p-7 md:p-10">
            <div className="absolute -right-12 -top-24 h-72 w-72 rounded-full bg-violet-500/20 blur-3xl" />
            <div className="absolute bottom-0 right-1/4 h-40 w-40 rounded-full bg-fuchsia-500/10 blur-3xl" />
            <div className="relative max-w-xl">
              <span className="rounded-full border border-violet-300/30 bg-violet-300/10 px-3 py-1.5 text-xs text-violet-200">
                ✦ YOUR PERSONAL AI MUSIC COMPANION
              </span>
              <h3 className="mt-6 text-3xl font-bold leading-tight md:text-5xl">
                Every mood has
                <br />a <span className="text-violet-300">melody.</span>
              </h3>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-gray-300">
                Discover music that understands you. Tell us how you feel and
                let Melora find your vibe.
              </p>
              <button
                onClick={() =>
                  document
                    .getElementById("moods")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
                className="mt-7 rounded-full bg-white px-6 py-3 text-sm font-bold text-[#171020] transition hover:scale-105"
              >
                Discover your vibe ↗
              </button>
            </div>
            <div className="absolute bottom-5 right-8 hidden text-[130px] opacity-20 md:block">
              ♫
            </div>
          </div>

          {/* Mood selection */}
          <section id="moods" className="mb-12">
            <div className="mb-5 flex items-end justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[3px] text-violet-400">
                  AI mood discovery
                </p>
                <h3 className="mt-2 text-2xl font-bold">
                  What&apos;s your vibe today?
                </h3>
              </div>
              <span className="hidden text-xs text-gray-500 sm:block">
                Powered by Melora AI ✦
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {moods.map((mood) => (
                <button
                  key={mood.name}
                  onClick={() => setActiveMood(mood.name)}
                  className={`rounded-2xl border bg-gradient-to-br ${mood.color} p-4 text-left transition hover:-translate-y-1 ${
                    activeMood === mood.name
                      ? "border-violet-400 ring-1 ring-violet-400/50"
                      : "border-white/10"
                  }`}
                >
                  <span className="text-3xl">{mood.emoji}</span>
                  <p className="mt-3 text-sm font-semibold">{mood.name}</p>
                  {activeMood === mood.name && (
                    <p className="mt-1 text-[10px] text-violet-300">
                      Selected ✓
                    </p>
                  )}
                </button>
              ))}
            </div>
            <p className="mt-3 text-xs text-gray-500">
              Your selected mood:{" "}
              <span className="text-violet-300">{activeMood}</span>
            </p>
          </section>

          {/* Trending tracks */}
          <section className="mb-12">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[3px] text-violet-400">
                  Made for your ears
                </p>
                <h3 className="mt-2 text-2xl font-bold">Trending for you</h3>
              </div>
              <button className="text-sm text-violet-400 hover:text-violet-300">
                See all →
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {filteredSongs.map((song) => {
                const isPlayable = Boolean(song.audioSrc);
                const isCurrent = currentSong.title === song.title;

                return (
                  <button
                    key={song.title}
                    onClick={() => handleSongSelect(song)}
                    disabled={!isPlayable}
                    title={
                      isPlayable
                        ? `Play ${song.title}`
                        : "Audio file not added yet"
                    }
                    className="group rounded-2xl border border-white/10 bg-white/[0.03] p-3 text-left transition hover:-translate-y-1 hover:border-violet-400/40 hover:bg-white/[0.06] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <div
                      className={`relative flex aspect-square items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br ${song.color}`}
                    >
                      <span className="text-6xl drop-shadow-lg">
                        {song.icon}
                      </span>
                      <span className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-violet-500 text-lg opacity-0 shadow-lg transition group-hover:opacity-100">
                        {isCurrent && playing ? "Ⅱ" : "▶"}
                      </span>
                    </div>
                    <p className="mt-4 truncate text-sm font-bold">
                      {song.title}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      {song.artist}
                    </p>
                    {!isPlayable && (
                      <p className="mt-2 text-[10px] text-gray-600">
                        Audio coming soon
                      </p>
                    )}
                  </button>
                );
              })}
              {filteredSongs.length === 0 && (
                <p className="col-span-full py-8 text-center text-sm text-gray-500">
                  No matching tracks found.
                </p>
              )}
            </div>
          </section>

          {/* Mood-based recommendations */}
          <section className="mb-12 rounded-3xl border border-white/10 bg-[#12111c] p-6 md:p-8">
            <div className="mb-6">
              <p className="text-xs font-semibold uppercase tracking-[3px] text-fuchsia-400">
                ✦ Mood-based discovery
              </p>
              <h3 className="mt-2 text-2xl font-bold">
                Your {activeMood.toLowerCase()} soundtrack
              </h3>
              <p className="mt-2 text-sm text-gray-400">
                Music selected based on your current mood.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {moodRecommendations.map((song) => {
                const isPlayable = Boolean(song.audioSrc);
                const isCurrent = currentSong.title === song.title;

                return (
                  <button
                    key={song.title}
                    onClick={() => handleSongSelect(song)}
                    disabled={!isPlayable}
                    className="group rounded-2xl border border-white/10 bg-white/[0.03] p-3 text-left transition hover:-translate-y-1 hover:border-violet-400/40 disabled:cursor-not-allowed disabled:opacity-60"
                    title={isPlayable ? `Play ${song.title}` : "Audio file not added yet"}
                  >
                    <div
                      className={`relative flex aspect-square items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br ${song.color}`}
                    >
                      <span className="text-5xl">{song.icon}</span>
                      {isPlayable && (
                        <span className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-violet-500 text-sm opacity-0 shadow-lg transition group-hover:opacity-100">
                          {isCurrent && playing ? "Ⅱ" : "▶"}
                        </span>
                      )}
                    </div>
                    <p className="mt-3 truncate text-sm font-bold">{song.title}</p>
                    <p className="mt-1 text-xs text-gray-500">{song.artist}</p>
                    {!isPlayable && (
                      <p className="mt-2 text-[10px] text-gray-600">Audio coming soon</p>
                    )}
                  </button>
                );
              })}
              {moodRecommendations.length === 0 && (
                <p className="col-span-full py-8 text-center text-sm text-gray-500">
                  No recommendations for this mood yet.
                </p>
              )}
            </div>
          </section>
          </section>
        </div>

            {/* Hidden audio element */}
            <audio
              ref={audioRef}
              src={currentSong.audioSrc ?? undefined}
              preload="metadata"
              onTimeUpdate={(event) =>
                setCurrentTime(event.currentTarget.currentTime)
              }
              onLoadedMetadata={(event) => {
                setDuration(Number.isFinite(event.currentTarget.duration) ? event.currentTarget.duration : 0);
              }}
              onDurationChange={(event) => {
                setDuration(Number.isFinite(event.currentTarget.duration) ? event.currentTarget.duration : 0);
              }}
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              onEnded={handleTrackEnded}
            />

      {/* Music player */}
      <footer className="fixed bottom-0 left-0 z-50 flex w-full items-center justify-between border-t border-white/10 bg-[#11101a]/95 px-4 py-3 backdrop-blur-xl md:px-8">
        <div className="flex min-w-0 flex-1 items-center gap-3 md:flex-none md:w-1/4">
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${currentSong.color} text-2xl`}
          >
            {currentSong.icon}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">
              {currentSong.title}
            </p>
            <p className="text-xs text-gray-500">{currentSong.artist}</p>
          </div>
          <button
            onClick={() => setLiked((previous) => !previous)}
            aria-label={liked ? "Remove from favourites" : "Add to favourites"}
            className={`ml-1 hidden sm:block ${liked ? "text-pink-400" : "text-gray-400 hover:text-pink-400"}`}
          >
            {liked ? "♥" : "♡"}
          </button>
        </div>

        <div className="flex flex-1 flex-col items-center gap-2 px-3">
          <div className="flex items-center gap-4">
            <button
              onClick={() => changeTrack(-1)}
              disabled={playableSongs.length < 2}
              aria-label="Previous track"
              className="text-gray-400 transition hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
            >
              |◀
            </button>
            <button
              onClick={handlePlayPause}
              disabled={!currentSong.audioSrc}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-lg text-black transition hover:scale-105 disabled:cursor-not-allowed disabled:opacity-50"
              aria-label={playing ? "Pause" : "Play"}
            >
              {playing ? "Ⅱ" : "▶"}
            </button>
            <button
              onClick={() => changeTrack(1)}
              disabled={playableSongs.length < 2}
              aria-label="Next track"
              className="text-gray-400 transition hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
            >
              ▶|
            </button>
          </div>

          <div className="flex w-full max-w-xs items-center gap-3">
            <span className="text-[10px] tabular-nums text-gray-500">
              {formatTime(currentTime)}
            </span>
            <input
              type="range"
              min={0}
              max={duration || 0}
              step={0.1}
              value={Math.min(currentTime, duration || 0)}
              disabled={!duration}
              onChange={(event) => {
                const newTime = Number(event.target.value);
                if (audioRef.current) {
                  audioRef.current.currentTime = newTime;
                  setCurrentTime(newTime);
                }
              }}
              aria-label="Seek through track"
              className="h-1 min-w-0 flex-1 cursor-pointer accent-violet-500 disabled:cursor-not-allowed"
            />
            <span className="text-[10px] tabular-nums text-gray-500">
              {formatTime(duration)}
            </span>
          </div>
        </div>

        <div className="hidden w-1/4 items-center justify-end gap-2 text-gray-400 sm:flex">
          <span aria-hidden="true">♫</span>
          <input
            type="range"
            min={0}
            max={100}
            value={volume}
            onChange={(event) => setVolume(Number(event.target.value))}
            aria-label="Volume"
            className="h-1 w-20 cursor-pointer accent-violet-500"
          />
          <span className="w-8 text-right text-[10px] tabular-nums">
            {volume}%
          </span>
        </div>
      </footer>
    </main>
  );
}
