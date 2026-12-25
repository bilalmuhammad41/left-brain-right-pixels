"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { PAGE_REGISTRY } from "@/lib/pages";
import { normalizeSlug } from "@/lib/slug";
import ScrollSmootherWrapper from "@/components/ScrollSmoother/ScrollSmootherWrapper";
import {
  refreshScroll,
  scrollToTop,
  setScrollPaused,
} from "@/lib/gsap";
import {
  fadeContentIn,
  revealContentUnderCurtain,
  slideCurtainUp,
} from "./transitions";
import { PageTransitionProvider } from "./PageTransitionContext";
import TransitionCurtain from "./TransitionCurtain";
import TransitionOverlay from "./TransitionOverlay";
import "./PageViews.css";

const PageTransitionShell = ({ formattedTime, children, introReady = true }) => {
  const pathname = usePathname();
  const router = useRouter();
  const curtainRef = useRef(null);
  const overlayRef = useRef(null);
  const pageRefs = useRef({});
  const skipPathSync = useRef(false);
  const hasPlayedInitial = useRef(false);
  const isTransitioningRef = useRef(false);

  const [activeSlug, setActiveSlug] = useState(() => normalizeSlug(pathname));
  const [renderedSlugs, setRenderedSlugs] = useState(() => [normalizeSlug(pathname)]);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const registerPageRef = useCallback((slug, ref) => {
    pageRefs.current[slug] = ref;
  }, []);

  const getPageElements = (slug) => {
    const pageRef = pageRefs.current[slug];
    if (!pageRef) return { contentEl: null, rootEl: null };
    return {
      contentEl: pageRef.contentRef?.current ?? null,
      rootEl: pageRef.rootRef?.current ?? null,
    };
  };

  const ensureRendered = useCallback((slug) => {
    setRenderedSlugs((current) =>
      current.includes(slug) ? current : [...current, slug]
    );
  }, []);

  const waitForPage = useCallback((slug) => {
    return new Promise((resolve) => {
      let attempts = 0;

      const tick = () => {
        const { contentEl } = getPageElements(slug);
        if (contentEl || attempts >= 30) {
          resolve(contentEl);
          return;
        }

        attempts += 1;
        requestAnimationFrame(tick);
      };

      requestAnimationFrame(tick);
    });
  }, []);

  const playEnter = useCallback((slug, { skipCurtain = false } = {}) => {
    return new Promise((resolve) => {
      requestAnimationFrame(() => {
        const { contentEl, rootEl } = getPageElements(slug);
        if (!contentEl) {
          resolve();
          return;
        }

        const animation = skipCurtain
          ? fadeContentIn(contentEl, rootEl)
          : revealContentUnderCurtain(
              curtainRef.current,
              overlayRef.current,
              contentEl,
              rootEl
            );

        if (animation?.then) {
          animation.then(resolve);
        } else {
          resolve();
        }
      });
    });
  }, []);

  const runTransition = useCallback(
    async (fromSlug, toSlug, { updateUrl = false } = {}) => {
      isTransitioningRef.current = true;
      setIsTransitioning(true);
      setScrollPaused(true);

      ensureRendered(toSlug);
      await waitForPage(toSlug);
      // The curtain takes the next page's palette so the swap behind it is seamless.
      if (curtainRef.current) {
        curtainRef.current.dataset.theme = PAGE_REGISTRY[toSlug]?.theme ?? "light";
      }
      await slideCurtainUp(curtainRef.current, overlayRef.current);

      skipPathSync.current = true;
      setActiveSlug(toSlug);

      if (updateUrl) {
        router.push(toSlug === "/" ? "/" : `${toSlug}/`);
      }

      scrollToTop(true);

      await playEnter(toSlug);

      requestAnimationFrame(() => {
        refreshScroll();
        setScrollPaused(false);
      });
      isTransitioningRef.current = false;
      setIsTransitioning(false);
    },
    [ensureRendered, playEnter, router, waitForPage]
  );

  const navigate = useCallback(
    (targetSlug) => {
      const nextSlug = normalizeSlug(targetSlug);
      if (isTransitioningRef.current || nextSlug === activeSlug) return;
      runTransition(activeSlug, nextSlug, { updateUrl: true });
    },
    [activeSlug, runTransition]
  );

  useEffect(() => {
    const slug = normalizeSlug(pathname);

    if (skipPathSync.current) {
      if (slug !== activeSlug) return;
      skipPathSync.current = false;
      return;
    }

    if (isTransitioningRef.current) return;

    if (slug === activeSlug && hasPlayedInitial.current) return;

    if (!hasPlayedInitial.current) {
      if (!introReady) return;

      let cancelled = false;
      let attempts = 0;
      const maxAttempts = 30;

      const tryPlayInitialEnter = async () => {
        if (cancelled) return;

        const { contentEl } = getPageElements(slug);

        if (!contentEl) {
          attempts += 1;
          if (attempts < maxAttempts) {
            requestAnimationFrame(tryPlayInitialEnter);
            return;
          }

          hasPlayedInitial.current = true;
          return;
        }

        await playEnter(slug, { skipCurtain: true });

        if (!cancelled) {
          hasPlayedInitial.current = true;
          requestAnimationFrame(refreshScroll);
        }
      };

      const frame = requestAnimationFrame(() => {
        tryPlayInitialEnter();
      });

      return () => {
        cancelled = true;
        cancelAnimationFrame(frame);
      };
    }

    if (slug !== activeSlug) {
      const fromSlug = activeSlug;
      const frame = requestAnimationFrame(() => {
        runTransition(fromSlug, slug);
      });

      return () => cancelAnimationFrame(frame);
    }
  }, [pathname, activeSlug, introReady, playEnter, runTransition]);

  const contextValue = {
    navigate,
    activeSlug,
    isTransitioning,
    registerPageRef,
  };

  return (
    <PageTransitionProvider value={contextValue}>
      {children}
      <ScrollSmootherWrapper>
        <main className="main w-full bg-[var(--bg)]">
          <div className="site-views">
            {renderedSlugs.map((slug) => {
              const entry = PAGE_REGISTRY[slug];
              if (!entry) return null;
              const View = entry.component;
              return (
                <PageView
                  key={slug}
                  slug={slug}
                  theme={entry.theme}
                  isActive={activeSlug === slug}
                  registerPageRef={registerPageRef}
                >
                  <View project={entry.project} post={entry.post} formattedTime={formattedTime} />
                </PageView>
              );
            })}
          </div>
        </main>
      </ScrollSmootherWrapper>
      <TransitionCurtain ref={curtainRef} />
      <TransitionOverlay ref={overlayRef} />
    </PageTransitionProvider>
  );
};

function PageView({ slug, theme = "light", isActive, registerPageRef, children }) {
  const rootRef = useRef(null);
  const contentRef = useRef(null);

  useLayoutEffect(() => {
    registerPageRef(slug, { rootRef, contentRef });
  }, [slug, registerPageRef]);

  return (
    <div
      ref={rootRef}
      className={`page-view ${isActive ? "page-view--active" : ""}`}
      data-page={slug}
      data-theme={theme}
      // `inert` hides inactive pages from assistive tech and also drops their focus.
      inert={!isActive}
    >
      <div ref={contentRef} className="page-view__content">
        {children}
      </div>
    </div>
  );
}

export default PageTransitionShell;
