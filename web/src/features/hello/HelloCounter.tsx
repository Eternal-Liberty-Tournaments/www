"use client";

import { useHelloViewModel } from "./hello-view-model";

export default function HelloCounter() {
  const { state, actions } = useHelloViewModel();

  return (
    <div style={{ marginTop: 32 }}>
      <button className="btn" onClick={actions.onTapPress}>Tap me</button>
      {state.tapCount > 0 && <p>Tapped {state.tapCount} {state.tapCount === 1 ? "time" : "times"}</p>}
    </div>
  );
}
