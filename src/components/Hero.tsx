import { useState, useEffect, useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { useDocument } from '../lib/hooks';
import { useTranslation } from '../lib/i18n';
import AnimatedHeading from './AnimatedHeading';

export default function Hero() {
  const { data: settings } = useDocument<any>('settings', 'global');
  const isUploading = false;
  const { t } = useTranslation();
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 1000], [0, 300]);
  const scale = useTransform(scrollY, [0, 1000], [1, 1.2]);
  const bgVideoRef = useRef<HTMLVideoElement | null>(null);
  const fgVideoRef = useRef<HTMLVideoElement | null>(null);

  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined'
      ? window.innerWidth < 768 || window.innerWidth / window.innerHeight < 1.05
      : false
  );
  useEffect(() => {
    const checkMobile = () =>
      setIsMobile(window.innerWidth < 768 || window.innerWidth / window.innerHeight < 1.05);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const DEFAULT_HERO_VIDEO = '/assets/aistudio/Transforming_reference_image_of___b2e6be34_t0-3.2_1080p_7315eefa.mp4';

  const sanitizeMediaUrl = (url: unknown): string | null => {
    if (!url || typeof url !== 'string') return null;
    const trimmed = url.trim();
    if (
      trimmed.length === 0 ||
      trimmed.includes('1554118811-1e0d58224f24') ||
      trimmed.includes('dv9ydi5xqt6jo0u9oddk')
    ) {
      return null;
    }
    return trimmed;
  };

  useEffect(() => {
    const cachedHeroImage = localStorage.getItem('heroImage');
    if (cachedHeroImage && cachedHeroImage.includes('1554118811-1e0d58224f24')) {
      localStorage.removeItem('heroImage');
    }
    const cachedHeroVideo = localStorage.getItem('heroVideo');
    if (cachedHeroVideo && cachedHeroVideo.includes('dv9ydi5xqt6jo0u9oddk')) {
      localStorage.removeItem('heroVideo');
    }
  }, []);

  useEffect(() => {
    const validHeroVid = sanitizeMediaUrl(settings?.heroVideo);
    if (validHeroVid) {
      localStorage.setItem('heroVideo', validHeroVid);
    } else if (settings?.heroVideo && typeof settings.heroVideo === 'string' && settings.heroVideo.includes('dv9ydi5xqt6jo0u9oddk')) {
      localStorage.removeItem('heroVideo');
    }
    const validHeroImg = sanitizeMediaUrl(settings?.heroImage);
    if (validHeroImg) {
      localStorage.setItem('heroImage', validHeroImg);
    } else if (settings?.heroImage && typeof settings.heroImage === 'string' && settings.heroImage.includes('1554118811-1e0d58224f24')) {
      localStorage.removeItem('heroImage');
    }
  }, [settings?.heroVideo, settings?.heroImage]);

  const title = settings?.heroTitle || t('hero.title');
  const subtitle = settings?.heroSubtitle || t('hero.subtitle');
  const image = sanitizeMediaUrl(settings?.heroImage) || sanitizeMediaUrl(localStorage.getItem('heroImage')) || null;

  let rawVideo =
    sanitizeMediaUrl(settings?.heroVideo) ||
    sanitizeMediaUrl(localStorage.getItem('heroVideo')) ||
    DEFAULT_HERO_VIDEO;
  if (rawVideo && rawVideo.includes('cloudinary.com') && rawVideo.includes('/upload/') && !rawVideo.includes('f_auto')) {
    rawVideo = rawVideo.replace('/upload/', '/upload/f_auto,q_auto/');
  }
  const video = rawVideo && rawVideo.length > 0 ? rawVideo : null;

  const isDefaultVideo = video === DEFAULT_HERO_VIDEO;
  const isMobileDefault = isMobile && isDefaultVideo;
  const objPos = isDefaultVideo
    ? isMobile
      ? '62% center'
      : 'center center'
    : isMobile
      ? `${settings?.mobileVideoPositionX ?? 50}% center`
      : 'center top';
  const objectFit = (isMobile && settings?.mobileVideoFit === 'contain') ? 'contain' : 'cover';

  const syncBackgroundVideo = () => {
    const fg = fgVideoRef.current;
    const bg = bgVideoRef.current;
    if (fg && bg && Math.abs(bg.currentTime - fg.currentTime) > 0.25) {
      bg.currentTime = fg.currentTime;
    }
  };

  return (
    <section
      id="home"
      className="relative h-screen flex items-end md:items-center justify-center overflow-hidden [perspective:1000px]"
    >
      <motion.div
        style={{ y, scale }}
        className="absolute inset-0 z-0 origin-center"
      >
        {video ? (
          isMobileDefault ? (
            <div className="relative w-full h-full overflow-hidden">
              {/* Full-screen live atmospheric backdrop from the same café video */}
              <video
                ref={bgVideoRef}
                key={`${video}-bg`}
                style={{ objectPosition: '62% 100%' }}
                src={video}
                preload="auto"
                autoPlay
                loop
                muted
                playsInline
                className="absolute inset-0 w-full h-full object-cover scale-110 blur-md brightness-95 saturate-110 pointer-events-none"
              />
              {/* Crisp foreground storefront video showing the full CAPPUCCINO7 sign, softly feathered into the live backdrop */}
              <video
                ref={fgVideoRef}
                key={video}
                onTimeUpdate={syncBackgroundVideo}
                style={{
                  objectPosition: objPos,
                  maskImage: 'linear-gradient(to bottom, transparent 0%, black 12%, black 75%, transparent 100%)',
                  WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 12%, black 75%, transparent 100%)',
                }}
                src={video}
                preload="auto"
                autoPlay
                loop
                muted
                playsInline
                className={`absolute inset-x-0 top-6 w-full h-[108vw] max-h-[62vh] object-cover transition-opacity duration-500 ${isUploading ? 'opacity-50' : 'opacity-100'} pointer-events-none`}
              />
            </div>
          ) : (
            <video
              key={video}
              style={{ objectPosition: objPos }}
              src={video}
              preload="auto"
              autoPlay
              loop
              muted
              playsInline
              className={`w-full h-full ${objectFit === 'contain' ? 'object-contain bg-black' : 'object-cover'} transition-opacity duration-500 ${isUploading ? 'opacity-50' : 'opacity-100'} pointer-events-none`}
            />
          )
        ) : image ? (
          <img
            style={{ objectPosition: objPos }}
            src={image}
            alt="Cappuccino 7 Cafe"
            className={`w-full h-full ${objectFit === 'contain' ? 'object-contain bg-black' : 'object-cover'} scale-[1.05] md:scale-[1.10] origin-center transition-opacity duration-500 ${isUploading ? 'opacity-50' : 'opacity-100'} pointer-events-none`}
            referrerPolicy="no-referrer"
          />
        ) : (
          <div className="w-full h-full bg-espresso-dark" />
        )}
        {video ? (
          <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-black/30 pointer-events-none" />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-b from-espresso-dark/60 via-espresso-dark/40 to-espresso-dark/80 pointer-events-none" />
        )}

        {isUploading && (
          <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center text-white z-20">
            <div className="w-12 h-12 border-4 border-coffee-brown border-t-transparent rounded-full animate-spin mb-4" />
            <span className="text-sm font-bold uppercase tracking-widest text-coffee-brown">Uploading Media...</span>
          </div>
        )}
      </motion.div>

      <div className={`relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-start ${isMobileDefault ? 'pb-10' : 'mt-[45vh] md:mt-[50vh]'}`}>
        <div className="max-w-2xl text-left">
          <div className="font-serif text-3xl md:text-5xl text-coffee-brown font-bold leading-tight mb-4 md:mb-6 drop-shadow-[0_0_15px_rgba(183,110,35,0.8)]">
            <AnimatedHeading text={title} tag="h2" className="text-coffee-brown font-serif" />
          </div>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.4, ease: "easeOut" }}
            className="text-white/95 text-base md:text-xl max-w-xl mb-7 md:mb-10 font-light leading-relaxed drop-shadow-md text-left"
          >
            {subtitle}
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.6, ease: "easeOut" }}
            className="flex flex-row flex-wrap sm:flex-nowrap items-center justify-start gap-3 sm:gap-4"
          >
            <a
              id="hero-cta-menu"
              href="#menu"
              className="bg-coffee-brown text-white px-7 sm:px-10 py-3.5 sm:py-4 rounded-full text-base sm:text-lg font-medium hover:bg-espresso-dark transition-all transform hover:scale-105 shadow-xl hover:shadow-coffee-brown/50"
            >
              {t('hero.cta')}
            </a>
            <a
              id="hero-cta-location"
              href="#location"
              className="bg-white/15 backdrop-blur-md text-white border border-white/25 px-7 sm:px-10 py-3.5 sm:py-4 rounded-full text-base sm:text-lg font-medium hover:bg-white/25 transition-all transform hover:scale-105 shadow-xl"
            >
              {t('hero.visit')}
            </a>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
