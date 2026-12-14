
import librosa
import numpy as np


def extract_audio_features(audio_file):
    """
    Extract musical features from an uploaded audio file.
    Analyses the first 30 seconds for the initial prototype.
    """

    y, sr = librosa.load(
        audio_file,
        sr=22050,
        mono=True,
        duration=30
    )

    if len(y) == 0:
        raise ValueError("The uploaded audio file is empty.")

    # Tempo
    tempo, _ = librosa.beat.beat_track(y=y, sr=sr)

    # Energy
    rms = librosa.feature.rms(y=y)

    # Zero Crossing Rate
    zcr = librosa.feature.zero_crossing_rate(y=y)

    # Spectral Centroid
    spectral_centroid = librosa.feature.spectral_centroid(
        y=y,
        sr=sr
    )

    # MFCC
    mfcc = librosa.feature.mfcc(
        y=y,
        sr=sr,
        n_mfcc=13
    )

    # Chroma
    chroma = librosa.feature.chroma_stft(
        y=y,
        sr=sr
    )

    return {
        "duration_analyzed_seconds": round(len(y) / sr, 2),
        "tempo_bpm": round(float(np.asarray(tempo).mean()), 2),
        "energy": round(float(np.mean(rms)), 4),
        "zero_crossing_rate": round(float(np.mean(zcr)), 4),
        "spectral_centroid": round(
            float(np.mean(spectral_centroid)), 2
        ),
        "mfcc": [
            round(float(value), 4)
            for value in np.mean(mfcc, axis=1)
        ],
        "chroma": [
            round(float(value), 4)
            for value in np.mean(chroma, axis=1)
        ]
    }
