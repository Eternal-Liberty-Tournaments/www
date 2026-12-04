// Pure state + reducer for the hello view model. No React, no I/O.

export type HelloState = { status: "content"; tapCount: number };

export type HelloAction = { type: "tapPressed" };

export const initialHelloState: HelloState = { status: "content", tapCount: 0 };

export function helloReducer(state: HelloState, action: HelloAction): HelloState {
  switch (action.type) {
    case "tapPressed":
      return { ...state, tapCount: state.tapCount + 1 };
  }
}
