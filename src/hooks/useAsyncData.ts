import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";

import { getApiErrorMessage } from "../api/apiErrorMessage";

type AsyncDataRequestKey = string | number | boolean | null | undefined;

export type UseAsyncDataOptions<T> = {
  enabled?: boolean;
  initialData?: T;
  requestKey?: AsyncDataRequestKey;
  errorMessage?: string;
  getErrorMessage?: (error: unknown) => string;
  onSuccess?: (data: T) => void;
  onError?: (error: unknown) => void;
};

export type UseAsyncDataResult<T> = {
  data: T | undefined;
  setData: Dispatch<SetStateAction<T | undefined>>;
  isLoading: boolean;
  error: string | null;
  reload: (options?: { silent?: boolean }) => Promise<T | undefined>;
};

export const useAsyncData = <T>(
  load: () => Promise<T>,
  options: UseAsyncDataOptions<T> = {},
): UseAsyncDataResult<T> => {
  const {
    enabled = true,
    initialData,
    requestKey,
    errorMessage = "Не удалось загрузить данные",
    getErrorMessage,
    onSuccess,
    onError,
  } = options;
  const [data, setData] = useState<T | undefined>(initialData);
  const [isLoading, setIsLoading] = useState(enabled);
  const [error, setError] = useState<string | null>(null);
  const requestIdRef = useRef(0);
  const loadRef = useRef(load);
  const callbacksRef = useRef({
    errorMessage,
    getErrorMessage,
    onSuccess,
    onError,
  });

  useEffect(() => {
    loadRef.current = load;
    callbacksRef.current = {
      errorMessage,
      getErrorMessage,
      onSuccess,
      onError,
    };
  });

  const execute = useCallback(async (silent = false) => {
    const requestId = requestIdRef.current + 1;

    requestIdRef.current = requestId;

    if (!silent) setIsLoading(true);
    setError(null);

    try {
      const result = await loadRef.current();

      if (requestIdRef.current !== requestId) return undefined;

      setData(result);
      callbacksRef.current.onSuccess?.(result);

      return result;
    } catch (requestError) {
      if (requestIdRef.current !== requestId) return undefined;

      const message =
        callbacksRef.current.getErrorMessage?.(requestError) ??
        getApiErrorMessage(requestError, callbacksRef.current.errorMessage);

      setError(message);
      callbacksRef.current.onError?.(requestError);

      return undefined;
    } finally {
      if (requestIdRef.current === requestId) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const timeoutId = window.setTimeout(() => {
      void execute();
    }, 0);

    return () => {
      window.clearTimeout(timeoutId);
      requestIdRef.current += 1;
    };
  }, [enabled, execute, requestKey]);

  const reload = useCallback(
    (reloadOptions?: { silent?: boolean }) => {
      if (!enabled) return Promise.resolve(undefined);

      return execute(reloadOptions?.silent);
    },
    [enabled, execute],
  );

  return {
    data,
    setData,
    isLoading: enabled && isLoading,
    error,
    reload,
  };
};
