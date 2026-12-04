"use client";

import { useMemo, useReducer } from "react";
import { helloReducer, initialHelloState } from "./hello-reducer";

/** View-model hook: `state` (single source of truth) + action-named handlers. */
export function useHelloViewModel() {
  const [state, dispatch] = useReducer(helloReducer, initialHelloState);
  const actions = useMemo(() => ({ onTapPress: () => dispatch({ type: "tapPressed" }) }), []);
  return { state, actions };
}
