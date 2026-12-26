/**
 * audio-unlock.js
 * Skrip khas untuk membuka kunci sistem audio (WebView / APK Android)
 */
(function () {
    let isUnlocked = false;
    let sharedAudioCtx = null;

    // 1. Fungsi utama untuk membuka kunci semua jenis audio pada sentuhan pertama
    function unlockAllAudio() {
        if (isUnlocked) return;

        // A. Buka kunci Web Audio API (untuk permainan / bunyi sintetik / Howler.js)
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (AudioContextClass) {
            if (!sharedAudioCtx) {
                sharedAudioCtx = new AudioContextClass();
            }
            if (sharedAudioCtx.state === 'suspended') {
                sharedAudioCtx.resume().catch(() => {});
            }
            // Mainkan bunyi senyap 1 milisaat untuk "mengejutkan" cip audio telefon
            try {
                const buffer = sharedAudioCtx.createBuffer(1, 1, 22050);
                const source = sharedAudioCtx.createBufferSource();
                source.buffer = buffer;
                source.connect(sharedAudioCtx.destination);
                source.start(0);
            } catch (e) {}
        }

        // B. Buka kunci semua tag <audio> dan <video> dalam HTML
        const mediaElements = document.querySelectorAll('audio, video');
        mediaElements.forEach(media => {
            // Pastikan laluan fail tiada tanda '/' di hadapan
            const src = media.getAttribute('src');
            if (src && src.startsWith('/')) {
                media.setAttribute('src', src.substring(1));
            }

            if (media.paused) {
                const originalVolume = media.volume;
                media.volume = 0; // Senyapkan sekejap supaya tidak terkejut
                media.play().then(() => {
                    media.pause();
                    media.currentTime = 0;
                    media.volume = originalVolume;
                }).catch(() => {
                    media.volume = originalVolume;
                });
            }
        });

        isUnlocked = true;
        console.log("Sistem Audio APK Berjaya Dibuka Kunci.");

        // Buang pendengar acara selepas berjaya
        ['touchstart', 'touchend', 'click', 'keydown'].forEach(evt => {
            document.removeEventListener(evt, unlockAllAudio, true);
        });
    }

    // 2. Pasang pengesan sentuhan pada keseluruhan skrin aplikasi
    ['touchstart', 'touchend', 'click', 'keydown'].forEach(evt => {
        document.addEventListener(evt, unlockAllAudio, true);
    });

    // 3. Baiki automatik jika kod JS lain cuba memanggil new Audio('/folder/bunyi.mp3')
    const OriginalAudio = window.Audio;
    window.Audio = function (src) {
        if (typeof src === 'string' && src.startsWith('/')) {
            src = src.substring(1); // Buang tanda '/' di depan secara automatik
        }
        return new OriginalAudio(src);
    };
})();
