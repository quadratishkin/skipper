import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router";

import {
  getMetrikaConsent,
  initMetrika,
  isMetrikaConfigured,
  setMetrikaConsent,
  trackPageView,
  type MetrikaConsent,
} from "../analytics/metrika";

export const useYandexMetrika = () => {
  const location = useLocation();
  const [consent, setConsent] = useState<MetrikaConsent | null>(() =>
    getMetrikaConsent(),
  );
  const lastTrackedUrlRef = useRef<string | null>(null);
  const initialHitDoneRef = useRef(false);

  useEffect(() => {
    if (!isMetrikaConfigured || consent !== "accepted") return;

    initMetrika();

    const currentUrl = `${window.location.origin}${location.pathname}${location.search}${location.hash}`;

    // init отправляет первый просмотр сам, поэтому не дублируем его.
    if (!initialHitDoneRef.current) {
      initialHitDoneRef.current = true;
      lastTrackedUrlRef.current = currentUrl;
      return;
    }

    if (lastTrackedUrlRef.current === currentUrl) return;

    lastTrackedUrlRef.current = currentUrl;
    trackPageView(currentUrl, document.title);
  }, [consent, location]);

  const accept = useCallback(() => {
    setMetrikaConsent("accepted");
    setConsent("accepted");
    initMetrika();
  }, []);

  const decline = useCallback(() => {
    setMetrikaConsent("declined");
    setConsent("declined");
  }, []);

  return {
    accept,
    decline,
    shouldShowCookieConsent: isMetrikaConfigured && consent === null,
  };
};
