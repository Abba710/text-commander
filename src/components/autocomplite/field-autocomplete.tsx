import { useEffect, useState } from "react";
import { AutoComplete } from "./app-auto-complete";
import { useFocusedField } from "@/hooks/use-focused-field";
import type { FieldTypes } from "@/types/app-types";
import { useSearch } from "@/hooks/use-search";
import { useAuth } from "@/hooks/use-auth";
import { useEntitlements } from "@/hooks/use-entitlement";

const MIN_WIDTH = 280;

function readValue(el: FieldTypes) {
  if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
    return el.value;
  }
  return el?.textContent ?? "";
}

function writeValue(el: FieldTypes, next: string) {
  if (!el) return;
  if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
    const proto = Object.getPrototypeOf(el);
    // Нативный setter нужен, чтобы React на странице увидел изменение
    Object.getOwnPropertyDescriptor(proto, "value")?.set?.call(el, next);
  } else {
    el.textContent = next;
  }
  el.dispatchEvent(new Event("input", { bubbles: true }));
}

export function FieldAutoComplete() {
  const { user } = useAuth();
  const { entitlements } = useEntitlements();
  const searchQueue = useSearch();
  const field = useFocusedField();
  const [value, setValue] = useState("");
  const [space, setSpace] = useState(0);
  const [windowWidth, setWindowWidth] = useState(0);
  const [rect, setRect] = useState<DOMRect | null>(null);

  useEffect(() => {
    const onInput = (e: Event) => {
      if (e.target !== field || !field) return;
      setValue(readValue(field));
    };
    document.addEventListener("focusin", onInput, true);
    document.addEventListener("input", onInput, true);
    return () => {
      document.removeEventListener("focusin", onInput, true);
      document.removeEventListener("input", onInput, true);
    };
  }, [field]);

  useEffect(() => {
    if (!field) {
      setRect(null);
      return;
    }
    const update = () => setRect(field.getBoundingClientRect());
    update();
    window.addEventListener("scroll", update, true);
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update, true);
      window.removeEventListener("resize", update);
    };
  }, [field, value]);

  useEffect(() => {
    console.log("user from effect: ", user);
    setSpace(calcSpace());
    setWindowWidth(calcWidth());
  }, [user, entitlements, rect]);

  const handleSetValue = (next: string) => {
    if (!field) return;
    writeValue(field, next);
    setValue(next);
  };

  if (!field || !rect) return null;

  function calcSpace() {
    if (!user) return 280;
    if (!entitlements.core) return 250;
    return searchQueue.flattenedCommands.length > 3 ? 55 * 5 : 150;
  }

  function calcWidth() {
    if (!user || !rect) {
      return 380;
    }
    return Math.max(rect.width, MIN_WIDTH);
  }

  const listStyle = {
    position: "fixed",
    top: rect.top - space,
    left: rect.left,
    width: windowWidth,
    zIndex: 2147483647,
  } as const;

  return (
    <div style={listStyle} onMouseDown={(e) => e.preventDefault()}>
      <AutoComplete value={value} field={field} setValue={handleSetValue} />
    </div>
  );
}
