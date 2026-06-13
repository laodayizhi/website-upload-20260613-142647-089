import { H as Hls } from './hls.esm.js';

const video = document.getElementById('video-player');
const playButton = document.querySelector('[data-play-button]');
const statusBox = document.querySelector('[data-player-status]');
const sourceButtons = Array.from(document.querySelectorAll('[data-source]'));
let hlsInstance = null;

function setStatus(message) {
    if (statusBox) {
        statusBox.textContent = message;
    }
}

function getActiveSource() {
    const activeButton = sourceButtons.find((button) => button.classList.contains('active'));
    return (activeButton && activeButton.dataset.source) || (video && video.dataset.src) || '';
}

function destroyHls() {
    if (hlsInstance) {
        hlsInstance.destroy();
        hlsInstance = null;
    }
}

function loadSource(source) {
    if (!video || !source) {
        setStatus('未找到可用播放源');
        return;
    }

    destroyHls();
    setStatus('正在加载播放源…');

    if (video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = source;
        setStatus('已启用浏览器原生 HLS 播放');
        return;
    }

    if (Hls && Hls.isSupported()) {
        hlsInstance = new Hls({
            enableWorker: true,
            lowLatencyMode: true,
            backBufferLength: 90
        });
        hlsInstance.loadSource(source);
        hlsInstance.attachMedia(video);
        hlsInstance.on(Hls.Events.MANIFEST_PARSED, () => {
            setStatus('播放源加载完成');
        });
        hlsInstance.on(Hls.Events.ERROR, (_event, data) => {
            if (data && data.fatal) {
                setStatus('播放源加载异常，请切换线路或稍后重试');
                destroyHls();
            }
        });
        return;
    }

    setStatus('当前浏览器不支持 HLS 播放');
}

async function playVideo() {
    if (!video) {
        return;
    }
    const source = getActiveSource();
    if (!video.src) {
        loadSource(source);
    }
    try {
        await video.play();
        if (playButton) {
            playButton.classList.add('is-hidden');
        }
        setStatus('正在播放');
    } catch (_error) {
        setStatus('浏览器拦截了自动播放，请再次点击播放');
    }
}

sourceButtons.forEach((button) => {
    button.addEventListener('click', () => {
        sourceButtons.forEach((item) => item.classList.remove('active'));
        button.classList.add('active');
        if (video) {
            video.removeAttribute('src');
            video.load();
        }
        loadSource(button.dataset.source || '');
    });
});

if (playButton) {
    playButton.addEventListener('click', playVideo);
}

if (video) {
    video.addEventListener('play', () => {
        if (playButton) {
            playButton.classList.add('is-hidden');
        }
    });
    video.addEventListener('pause', () => {
        if (playButton && video.currentTime === 0) {
            playButton.classList.remove('is-hidden');
        }
    });
}
