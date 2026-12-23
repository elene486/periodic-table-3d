"use client";

import { Component, type ReactNode } from "react";

/** Keeps the page working when 3D can't start. */
export default class StageBoundary extends Component<
  { children: ReactNode; fallback?: ReactNode; onFailed?: () => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFailed?.();
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
