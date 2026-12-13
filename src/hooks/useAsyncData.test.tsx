import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useAsyncData } from "./useAsyncData";

describe("useAsyncData", () => {
  it("загружает данные и снимает загрузку", async () => {
    const load = vi.fn().mockResolvedValue("данные");
    const { result } = renderHook(() => useAsyncData(load));

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.data).toBe("данные");
    expect(result.current.error).toBeNull();
    expect(load).toHaveBeenCalledTimes(1);
  });

  it("показывает ошибку загрузки", async () => {
    const load = vi.fn().mockRejectedValue(new Error("fail"));
    const { result } = renderHook(() =>
      useAsyncData(load, { errorMessage: "Не удалось загрузить" }),
    );

    await waitFor(() =>
      expect(result.current.error).toBe("Не удалось загрузить"),
    );

    expect(result.current.isLoading).toBe(false);
  });

  it("повторно загружает данные через reload", async () => {
    const load = vi
      .fn()
      .mockResolvedValueOnce("первый")
      .mockResolvedValueOnce("второй");
    const { result } = renderHook(() => useAsyncData(load));

    await waitFor(() => expect(result.current.data).toBe("первый"));

    await act(async () => {
      await result.current.reload();
    });

    expect(result.current.data).toBe("второй");
    expect(load).toHaveBeenCalledTimes(2);
  });

  it("не загружает данные, если disabled", async () => {
    const load = vi.fn().mockResolvedValue("данные");
    const { result } = renderHook(() => useAsyncData(load, { enabled: false }));

    await act(async () => {
      await Promise.resolve();
    });

    expect(load).not.toHaveBeenCalled();
    expect(result.current.isLoading).toBe(false);
  });
});
