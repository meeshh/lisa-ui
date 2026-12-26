"use client";
import { createContext, type RefObject } from "react";

/** The page of the `AppShell` around it: where the keyboard goes from the menu and from a panel. */
export const ShellPage = createContext<RefObject<HTMLElement | null> | null>(null);
