import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

import "../styles/hero.css";

gsap.registerPlugin(ScrollTrigger);

const HeroSection = () => {
  const sectionRef = useRef(null);
  const videoRef = useRef(null);
  const titleRef = useRef(null);
  const subtitleRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;
    video.load();

    // ------------------------------
    // LENIS SMOOTH SCROLL
    // ------------------------------

    const lenis = new Lenis({
      duration: 1.2,
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 2,
      infinite: false,
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);

    lenis.on("scroll", ScrollTrigger.update);

    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });

    gsap.ticker.lagSmoothing(0);

    // ------------------------------
    // VIDEO SCRUB
    // ------------------------------

    const setupAnimation = () => {
      const proxy = {
        time: 0,
      };

      const duration = video.duration || 1;

      gsap.to(proxy, {
        time: duration,
        ease: "none",

        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "+=5000",
          pin: true,
          scrub: 1.5,
          anticipatePin: 1,
        },

        onUpdate: () => {
          if (Math.abs(video.currentTime - proxy.time) > 0.02) {
            video.currentTime = proxy.time;
          }
        },
      });

      // ------------------------------
      // TEXT ANIMATIONS
      // ------------------------------

      gsap.fromTo(
        titleRef.current,
        {
          y: 120,
          opacity: 0,
        },
        {
          y: 0,
          opacity: 1,
          duration: 1,

          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top center",
            end: "top top",
            scrub: 1,
          },
        },
      );

      gsap.fromTo(
        subtitleRef.current,
        {
          y: 80,
          opacity: 0,
        },
        {
          y: 0,
          opacity: 1,
          duration: 1,

          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top center",
            end: "top top",
            scrub: 1.5,
          },
        },
      );

      // ------------------------------
      // VIDEO SCALE EFFECT
      // ------------------------------

      gsap.to(video, {
        scale: 1.15,

        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    };

    // Wait for metadata before animation
    if (video.readyState >= 1) {
      setupAnimation();
    } else {
      video.addEventListener("loadedmetadata", setupAnimation);
    }

    // iOS / Safari fix
    video.play().then(() => {
      video.pause();
    });

    const warmupVideo = async () => {
      try {
        await video.play();

        setTimeout(() => {
          video.pause();
          video.currentTime = 0;
        }, 200);
      } catch (err) {
        console.log(err);
      }
    };

    warmupVideo();

    return () => {
      ScrollTrigger.getAll().forEach((trigger) => trigger.kill());

      gsap.ticker.remove(lenis.raf);

      lenis.destroy();

      video.removeEventListener("loadedmetadata", setupAnimation);
    };
  }, []);

  return (
    <section ref={sectionRef} className="hero-section">
      <video
        ref={videoRef}
        className="hero-video"
        src="/video-optimized.mp4"
        muted
        playsInline
        preload="auto"
        crossOrigin="anonymous"
      />

      <div className="overlay" />

      <div className="hero-content">
        <h1 ref={titleRef}>
          ROCKSTAR STYLE
          <br />
          SCROLL CINEMATICS
        </h1>

        <p ref={subtitleRef}>Smooth scroll driven storytelling with GSAP.</p>
      </div>
    </section>
  );
};

export default HeroSection;
