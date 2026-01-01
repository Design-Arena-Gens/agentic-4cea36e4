"use client";

import { Dispatch, SetStateAction, useEffect, useRef, useState } from "react";

type Serializer<T> = {
  load: (raw: string | null) => T;
  save: (value: T) => string;
};

const defaultSerializer = <T,>(fallback: T): Serializer<T> => ({
  load: (raw) => {
    if (!raw) return fallback;
    try {
      return JSON.parse(raw) as T;
    } catch (error) {
      console.warn("Failed to parse persisted state", error);
      return fallback;
    }
  },
  save: (value) => JSON.stringify(value),
});

export const usePersistentState = <T,>(
  key: string,
  initialValue: T,
  serializer: Serializer<T> = defaultSerializer(initialValue),
): [T, Dispatch<SetStateAction<T>>] => {
  const serializerRef = useRef(serializer);

  useEffect(() => {
    serializerRef.current = serializer;
  }, [serializer]);

  const [state, setState] = useState<T>(() => {
    if (typeof window === "undefined") return initialValue;
    const raw = window.localStorage.getItem(key);
    return serializer.load(raw);
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(key, serializerRef.current.save(state));
  }, [key, state]);

  return [state, setState];
};
