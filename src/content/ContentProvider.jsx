import React, { createContext, useContext, useEffect, useState } from "react";
import defaults from "../../shared/default-content.json";

const Context = createContext(defaults);
export const useContent = () => useContext(Context);

let pending;
const load = () =>
  pending ||
  (pending = fetch("/api/content")
    .then((r) => {
      if (!r.ok) throw new Error("Content unavailable");
      return r.json();
    })
    .then((d) => d.content)
    .catch((error) => {
      pending = null;
      throw error;
    }));

export function ContentProvider({ children }) {
  const [content, setContent] = useState(defaults);
  useEffect(() => {
    let active = true;
    load()
      .then((data) => {
        if (active) setContent(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  return <Context.Provider value={content}>{children}</Context.Provider>;
}
