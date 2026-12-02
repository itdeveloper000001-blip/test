const $ = (selector, root = document) => root.querySelector(selector);
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

const gallery = $('.imgs');

if (gallery) {
    // ---------- видео: играет без звука, по кругу, только пока карточка видна ----------
    const videoIO = (!RM && 'IntersectionObserver' in window)
        ? new IntersectionObserver(entries => {
            entries.forEach(entry => {
                const v = entry.target;
                if (entry.isIntersecting) v.play().catch(() => {});
                else v.pause();
            });
        }, { threshold: 0.35 })
        : null;

    const setupVideo = video => {
        const src = video.getAttribute('src') || '';
        video.muted = true;
        video.defaultMuted = true;
        video.loop = true;
        video.playsInline = true;
        video.controls = false;
        video.disablePictureInPicture = true;
        video.preload = 'metadata';
        video.setAttribute('muted', '');
        video.setAttribute('playsinline', '');
        video.setAttribute('webkit-playsinline', '');
        // #t=0.1 — чтобы вместо чёрного экрана сразу был первый кадр (особенно на iPhone)
        if (!src.includes('#')) video.src = src + '#t=0.1';
        if (videoIO) videoIO.observe(video);
    };

    const photos = [...gallery.querySelectorAll('img, video')].map((img, index) => {
        const isVideo = img.tagName === 'VIDEO';
        const src = img.getAttribute('src') || '';
        const file = src.split('/').pop().replace(/\.[^.]+$/, '');

        let category = 'other';
        let label = 'Little moment';

        if (file.startsWith('sexy_body')) {
            category = 'body';
            label = img.tagName === 'VIDEO' ? 'Video' : 'Body';
        } else if (file.startsWith('norm_body')) {
            category = 'normal';
            label = 'Everyday';
        } else if (file.startsWith('cute_face')) {
            category = 'face';
            label = 'Portrait';
        } else if (file.startsWith('heart_')) {
            category = 'heart';
            label = 'Favorite';
        } else if (file.startsWith('girl_version')) { 
            category = 'girls'; 
            label = 'girl version'; 
        }

        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'photo_card';
        card.dataset.category = category;
        card.hidden = true;
        card.setAttribute('aria-label', `Открыть фото ${index + 1}: ${label}`);

        if (isVideo) {
            card.classList.add('is_video');
            card.setAttribute('aria-label', `Открыть видео ${index + 1}: ${label}`);
            setupVideo(img);
        } else {
            img.alt ||= label;
            img.loading = 'lazy';
            img.decoding = 'async';
        }

        card.append(img);

        const caption = document.createElement('span');
        caption.className = 'photo_label';
        caption.innerHTML = `<span>${label}</span><small>${String(index + 1).padStart(2, '0')}</small>`;
        card.append(caption);

        if (isVideo) {
            const tag = document.createElement('span');
            tag.className = 'video_tag';
            tag.textContent = '▶ VIDEO';
            card.append(tag);
        }

        gallery.append(card);

        return { card, img, file, label, isVideo };
    });

    const photoCount = $('#photo-count');
    if (photoCount) {
        photoCount.textContent = String(photos.length).padStart(2, '0');
    }

    const filterCount = $('.filter_count');
    if (filterCount) {
        filterCount.textContent = photos.length;
    }

    const songs = {
    body:   './music/kinijefa.aac',
    normal: './music/N.mp3',
    face:   './music/я.mp4',
    heart:  './music/я.mp4',
    girls:  './music/dan.mp3',
    other:  './music/Ромашка белая.mp3',
    };

    const player = new Audio();
    player.volume = 0.8;
    player.loop = true;

    let playingCategory = null;

    document.querySelectorAll('.filter').forEach(button => {
        button.addEventListener('click', () => {
            const category = button.dataset.filter;

            // Кнопка Stop останавливает музыку и снимает выделение фильтра
            if (category === 'stop') {
                player.pause();
                player.currentTime = 0;
                player.removeAttribute('src');
                player.load();
                playingCategory = null;
                document.querySelector('.filter.active')?.classList.remove('active');
                return;
            }

            document.querySelector('.filter.active')?.classList.remove('active');
            button.classList.add('active');

            photos.forEach(photo => {
                photo.card.hidden = photo.card.dataset.category !== category;
            });

            // Повторное нажатие на активную песню — остановить
            if (playingCategory === category && !player.paused) {
                player.pause();
                player.currentTime = 0;
                playingCategory = null;
                return;
            }

            const song = songs[category];
            if (!song) return;

            player.pause();
            player.src = song;
            player.currentTime = 0;

            player.play()
                .then(() => {
                    playingCategory = category;
                })
                .catch(error => {
                    playingCategory = null;
                    console.warn('Не удалось включить музыку:', error);
                });
        });
    });

    document.querySelectorAll('.filter').forEach(button => {
        button.addEventListener('click', () => {
            document.querySelector('.filter.active')?.classList.remove('active');
            button.classList.add('active');

            const selectedCategory = button.dataset.filter;

            photos.forEach(photo => {
                photo.card.hidden =
                    photo.card.dataset.category !== selectedCategory;
            });
        });
    });

    const lightbox = $('.lightbox');
    const lightboxImg = $('.lightbox_image');
    const lightboxVideo = $('.lightbox_video');
    let current = 0;

    const showPhoto = index => {
        current = (index + photos.length) % photos.length;
        const photo = photos[current];

        if (photo.isVideo && lightboxVideo) {
            // видео: без звука, по кругу, с плавным появлением
            lightboxImg.hidden = true;
            lightboxVideo.hidden = false;
            lightboxVideo.muted = true;
            lightboxVideo.loop = true;
            lightboxVideo.src = photo.img.currentSrc || photo.img.src;
            lightboxVideo.classList.remove('pop');
            void lightboxVideo.offsetWidth;
            lightboxVideo.classList.add('pop');
            lightboxVideo.play().catch(() => {});
        } else {
            if (lightboxVideo) {
                lightboxVideo.pause();
                lightboxVideo.hidden = true;
            }
            lightboxImg.hidden = false;
            lightboxImg.src = photo.img.src;
            lightboxImg.alt = photo.img.alt;
        }

        const name = $('.lightbox_name');
        if (name) {
            name.textContent =
                `${photo.label} · ${photo.file.replace(/[_-]/g, ' ')}`;
        }

        const number = $('.lightbox_number');
        if (number) {
            number.textContent =
                `${String(current + 1).padStart(2, '0')} / ${String(photos.length).padStart(2, '0')}`;
        }
    };

    photos.forEach((photo, index) => {
        photo.card.addEventListener('click', () => {
            showPhoto(index);
            lightbox.showModal();
        });
    });

    $('.lightbox_close')?.addEventListener('click', () => lightbox.close());

    // при закрытии просмотра видео останавливаем; тап по видео — пауза / продолжить
    lightbox?.addEventListener('close', () => lightboxVideo?.pause());
    lightboxVideo?.addEventListener('click', () => {
        if (lightboxVideo.paused) lightboxVideo.play().catch(() => {});
        else lightboxVideo.pause();
    });

    $('.lightbox_nav.prev')?.addEventListener('click', () => {
        showPhoto(current - 1);
    });

    $('.lightbox_nav.next')?.addEventListener('click', () => {
        showPhoto(current + 1);
    });

    lightbox?.addEventListener('click', event => {
        if (event.target === lightbox) {
            lightbox.close();
        }
    });

    lightbox?.addEventListener('keydown', event => {
        if (event.key === 'ArrowLeft') showPhoto(current - 1);
        if (event.key === 'ArrowRight') showPhoto(current + 1);
    });
    const cv = $('#pt');
    if (cv) {
        const cx = cv.getContext('2d');
        let W= 0, H = 0;
        const mouse = { x: -9999, y: -9999};
        // iPhone: плотность пикселей 3 - ограничиваем до 2, иначе холст слишком тяжёлый.
        // Не пересоздаём холст, когда Safari просто прячет/показывает адресную строку.
        const DPR = Math.min(window.devicePixelRatio || 1, 2);
        let lastW = 0, lastH = 0;
        const resize = () => {
            if (lastW && innerWidth === lastW && Math.abs(innerHeight - lastH) < 200) return;
            lastW = innerWidth;
            lastH = innerHeight;
            W = cv.width = Math.round(innerWidth * DPR);
            H = cv.height = Math.round(innerHeight * DPR);
            cx.setTransform(DPR, 0, 0, DPR, 0, 0);
        };
        resize();
        addEventListener('resize', resize);

        addEventListener('pointermove', e => {
            mouse.x = e.clientX;
            mouse.y = e.clientY;
        });
        addEventListener('pointerleave', () => {
            mouse.x = -9999;
            mouse.y = -9999;
        });

        const low = (navigator.hardwareConcurrency || 4) < 4;

        const count = low ? 32 : 64;
        const particles = Array.from({ length: count }, () => ({
            x: Math.random() * (innerWidth || 800),
            y: Math.random() * (innerHeight || 600),
            r: Math.random() * 1.8 + 0.5,
            vx: (Math.random() - 0.5) * 0.22,
            vy: -(Math.random() * 0.28 + 0.06),
            phase: Math.random() * Math.PI * 2
        }));

        function drawLinks() {
            const maxD = 100;
            for (let i = 0; i < particles.length; i++) {
                for (let j = i + 1; j < particles.length; j++) {
                    const a = particles[i], b = particles[j];
                    const dx = a.x - b.x, dy = a.y - b.y;
                    const d2 = dx * dx + dy * dy;
                    if (d2 < maxD * maxD) {
                        const d = Math.sqrt(d2);
                        const alpha = (1 - d / maxD) * 0.14;
                        cx.beginPath();
                        cx.strokeStyle = `rgba(150, 210, 255, ${alpha})`;
                        cx.lineWidth = 0.7;
                        cx.moveTo(a.x, a.y);
                        cx.lineTo(b.x, b.y);
                        cx.stroke();
                    }
                }
            }
        }
        if (!RM) {
            (function loop(t) {
                cx.clearRect(0, 0, innerWidth, innerHeight);

                if (mouse.x > 0) {
                    const g = cx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 260);
                    g.addColorStop(0, 'rgba(56, 189, 248, 0.05)');
                    g.addColorStop(1, 'transparent');
                    cx.fillStyle = g;
                    cx.fillRect(0, 0, innerWidth, innerHeight);
                }

                drawLinks();

                for (const o of particles) {
                    o.x += o.vx + Math.sin(t * 0.00045 + o.phase) * 0.07;
                    o.y += o.vy;

                    if (mouse.x > 0) {
                        const dx = mouse.x - o.x;
                        const dy = mouse.y - o.y;
                        const d = Math.sqrt(dx * dx + dy * dy) || 1;
                        if (d < 160) {
                            o.x += (dx / d) * 0.1;
                            o.y += (dy / d) * 0.1;
                        }
                    }

                    if (o.y < -12) {
                        o.y = innerHeight + 12;
                        o.x = Math.random() * innerWidth;
                    }
                    if (o.x < -24) o.x = innerWidth + 24;
                    if (o.x > innerWidth + 24) o.x = -24;

                    const pulse = 0.3 + 0.5 * Math.abs(Math.sin(t * 0.0007 + o.phase));
                    const r = o.r * (0.9 + 0.25 * Math.sin(t * 0.001 + o.phase));


                    cx.beginPath();
                    cx.arc(o.x, o.y, r * 3.2, 0, Math.PI * 2);
                    cx.fillStyle = `rgba(100, 185, 255, ${pulse * 0.07})`;
                    cx.fill();

                    cx.beginPath();
                    cx.arc(o.x, o.y, r, 0, Math.PI * 2);
                    cx.fillStyle = `rgba(200, 235, 255, ${pulse})`;
                    cx.fill();
                }

                requestAnimationFrame(loop);
            })(0);
        }
    }
}