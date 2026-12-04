/*!
 * Copyright (c) Microsoft Corporation. All rights reserved.
 * Licensed under the MIT License.
 */

import * as React from "react";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import {
    createTabster,
    disposeTabster,
    getInternal,
    getModalizer,
    getTabster,
    setTabsterAttribute,
    type Types,
} from "tabster";

let container: HTMLDivElement;
let reactRoot: Root | undefined;

function initialize(
    visibilityMode?: Types.TabsterCoreProps["visibilityMode"]
): Types.Tabster {
    const tabster = createTabster(window, {
        autoRoot: {},
        controlTab: false,
        visibilityMode,
    });
    getInternal(tabster).resumeObserver(true);
    return tabster;
}

function button(): HTMLButtonElement {
    const element = document.createElement("button");
    element.textContent = "Action";
    container.appendChild(element);
    return element;
}

beforeEach(() => {
    container = document.createElement("div");
    document.body.appendChild(container);
});

afterEach(async () => {
    if (reactRoot) {
        await act(async () => reactRoot?.unmount());
        reactRoot = undefined;
    }
    const tabster = getTabster(window);
    if (tabster) {
        disposeTabster(tabster, true);
    }
    document.body.replaceChildren();
    document.body.removeAttribute("style");
    document.documentElement.removeAttribute("style");
});

describe("default layout policy in JSDOM", () => {
    it("rejects discovery despite successful native focus without geometry", () => {
        const action = button();
        const tabster = initialize();
        expect(action.offsetParent).toBeNull();
        expect(action.getClientRects()).toHaveLength(0);
        const rect = document.body.getBoundingClientRect();
        expect([rect.width, rect.height]).toEqual([0, 0]);
        expect(tabster.focusable.findFirst({ container })).toBeNull();
        expect(tabster.focusedElement.focus(action)).toBe(false);
        action.focus();
        expect(document.activeElement).toBe(action);
    });
});

describe("non-layout focus discovery", () => {
    it("discovers and focuses an enabled button with real DOM APIs", () => {
        const action = button();
        const tabster = initialize("non-layout");
        expect(action.offsetParent).toBeNull();
        expect(action.getClientRects()).toHaveLength(0);
        expect(tabster.focusable.findFirst({ container })).toBe(action);
        expect(tabster.focusedElement.focus(action)).toBe(true);
        expect(document.activeElement).toBe(action);
        action.blur();
        expect(tabster.focusedElement.focusFirst({ container })).toBe(true);
        expect(document.activeElement).toBe(action);
    });

    it.each([
        "disabled",
        "aria-hidden",
        "hidden",
        "display",
        "visibility",
        "collapse",
        "ancestor-display",
        "ancestor-visibility",
        "ancestor-content",
    ])("skips a leading %s candidate", (hiddenBy) => {
        const leading = button();
        const action = button();
        if (hiddenBy === "disabled") {
            leading.disabled = true;
        } else if (hiddenBy === "aria-hidden") {
            leading.setAttribute("aria-hidden", "true");
        } else if (hiddenBy === "hidden") {
            leading.hidden = true;
        } else if (hiddenBy === "display") {
            leading.style.display = "none";
        } else if (hiddenBy === "visibility" || hiddenBy === "collapse") {
            leading.style.visibility =
                hiddenBy === "collapse" ? "collapse" : "hidden";
        } else {
            const parent = document.createElement("div");
            container.insertBefore(parent, leading);
            parent.appendChild(leading);
            if (hiddenBy === "ancestor-display") {
                parent.style.display = "none";
            } else if (hiddenBy === "ancestor-visibility") {
                parent.style.visibility = "hidden";
            } else {
                parent.style.setProperty("content-visibility", "hidden");
            }
        }
        const tabster = initialize("non-layout");
        expect(tabster.focusable.isFocusable(leading)).toBe(false);
        expect(tabster.focusable.findFirst({ container })).toBe(action);
        expect(tabster.focusedElement.focusFirst({ container })).toBe(true);
        expect(document.activeElement).toBe(action);
    });

    it.each(["html", "body"])("rejects display:none on %s", (tag) => {
        const action = button();
        const tabster = initialize("non-layout");
        const ancestor =
            tag === "html" ? document.documentElement : document.body;
        ancestor.style.display = "none";
        expect(tabster.focusable.isVisible(action)).toBe(false);
        expect(tabster.focusable.findFirst({ container })).toBeNull();
    });

    it("discovers a visible descendant of a hidden focusable ancestor", () => {
        const hidden = document.createElement("div");
        hidden.tabIndex = 0;
        hidden.style.visibility = "hidden";
        container.appendChild(hidden);
        const action = button();
        action.style.visibility = "visible";
        hidden.appendChild(action);
        const tabster = initialize("non-layout");
        expect(tabster.focusable.isVisible(hidden)).toBe(false);
        expect(tabster.focusable.findFirst({ container })).toBe(action);
        expect(tabster.focusable.findLast({ container })).toBe(action);
        expect(tabster.focusedElement.focusFirst({ container })).toBe(true);
        expect(document.activeElement).toBe(action);
    });

    it("distinguishes a content-hidden element from its descendants", () => {
        const hidden = document.createElement("div");
        hidden.tabIndex = 0;
        hidden.style.setProperty("content-visibility", "hidden");
        container.appendChild(hidden);
        const action = button();
        hidden.appendChild(action);
        const tabster = initialize("non-layout");
        expect(tabster.focusable.isFocusable(hidden)).toBe(true);
        expect(tabster.focusable.isVisible(action)).toBe(false);
        expect(tabster.focusable.findAll({ container })).toEqual([hidden]);
        expect(tabster.focusedElement.focus(hidden)).toBe(true);
        expect(document.activeElement).toBe(hidden);
    });

    it("rejects disconnected candidates and detached containers", () => {
        const action = button();
        const tabster = initialize("non-layout");
        expect(tabster.focusable.isVisible(action)).toBe(true);
        container.remove();
        expect(tabster.focusable.isVisible(action)).toBe(false);
        expect(tabster.focusable.findFirst({ container })).toBeNull();
        expect(tabster.focusedElement.focus(action)).toBe(false);
    });

    it("rejects candidates in a document without a window", () => {
        const otherDocument = document.implementation.createHTMLDocument();
        const action = otherDocument.createElement("button");
        otherDocument.body.appendChild(action);
        const tabster = initialize("non-layout");
        expect(action.isConnected).toBe(true);
        expect(otherDocument.defaultView).toBeNull();
        expect(tabster.focusable.isVisible(action)).toBe(false);
    });

    it("reads new styles and connection state on subsequent searches", () => {
        const action = button();
        const tabster = initialize("non-layout");
        expect(tabster.focusable.findFirst({ container })).toBe(action);
        container.style.display = "none";
        expect(tabster.focusable.findFirst({ container })).toBeNull();
        container.style.display = "";
        action.style.visibility = "hidden";
        expect(tabster.focusable.findFirst({ container })).toBeNull();
        action.style.visibility = "visible";
        container.style.setProperty("content-visibility", "hidden");
        expect(tabster.focusable.findFirst({ container })).toBeNull();
        container.style.removeProperty("content-visibility");
        action.remove();
        expect(tabster.focusable.isVisible(action)).toBe(false);
        container.appendChild(action);
        expect(tabster.focusable.findFirst({ container })).toBe(action);
    });

    it("preserves programmatic focus and explicit visibility bypasses", () => {
        const action = button();
        action.tabIndex = -1;
        const tabster = initialize("non-layout");
        expect(tabster.focusable.findFirst({ container })).toBeNull();
        expect(
            tabster.focusable.findFirst({
                container,
                includeProgrammaticallyFocusable: true,
            })
        ).toBe(action);
        action.style.display = "none";
        expect(tabster.focusable.isFocusable(action, true)).toBe(false);
        expect(tabster.focusable.isFocusable(action, true, true)).toBe(true);
        expect(
            tabster.focusable.findElement({
                container,
                acceptCondition: (element) => element === action,
            })
        ).toBe(action);
    });

    it("preserves ancestor accessibility filtering", () => {
        const parent = document.createElement("div");
        parent.setAttribute("aria-hidden", "true");
        container.appendChild(parent);
        const action = button();
        parent.appendChild(action);
        const tabster = initialize("non-layout");
        expect(tabster.focusable.isVisible(action)).toBe(true);
        expect(tabster.focusable.findFirst({ container })).toBeNull();
        expect(tabster.focusedElement.focus(action)).toBe(false);
    });

    it("preserves active modal filtering", async () => {
        const tabster = initialize("non-layout");
        const modalizer = getModalizer(tabster);
        const outside = button();
        const modal = document.createElement("div");
        setTabsterAttribute(modal, {
            modalizer: { id: "dialog", isOthersAccessible: true },
        });
        container.appendChild(modal);
        const action = button();
        modal.appendChild(action);
        await new Promise((resolve) => window.setTimeout(resolve, 0));
        expect(modalizer.activate(modal)).toBe(true);
        expect(tabster.focusable.isFocusable(outside)).toBe(true);
        expect(
            tabster.focusable.findFirst({
                container,
                useActiveModalizer: true,
            })
        ).toBe(action);
    });
});

describe("window visibility configuration", () => {
    it.each(["layout", "non-layout"] as const)(
        "reuses %s and rejects conflicts without leaking a wrapper",
        (mode) => {
            const action = button();
            const first = initialize(mode);
            const second = initialize();
            const third = initialize(mode);
            expect(second.focusable).toBe(first.focusable);
            expect(third.focusable).toBe(first.focusable);
            expect(() =>
                initialize(mode === "layout" ? "non-layout" : "layout")
            ).toThrow("visibilityMode cannot change");
            disposeTabster(first);
            expect(getTabster(window)?.focusable).toBe(second.focusable);
            disposeTabster(second);
            expect(getTabster(window)?.focusable).toBe(third.focusable);
            disposeTabster(third);
            expect(getTabster(window)).toBeNull();
            const recreated = initialize(
                mode === "layout" ? "non-layout" : "layout"
            );
            expect(recreated.focusable.isVisible(action)).toBe(
                mode === "layout"
            );
        }
    );

    it("does not merge props from a conflicting request", () => {
        const tabster = initialize("non-layout");
        const previousParent = tabster.core.getParent;
        expect(() =>
            createTabster(window, {
                visibilityMode: "layout",
                getParent: () => container,
            })
        ).toThrow("visibilityMode cannot change");
        expect(tabster.core.getParent).toBe(previousParent);
    });

    it("recreates the default policy after disposing all wrappers", () => {
        const action = button();
        const first = initialize("non-layout");
        initialize();
        disposeTabster(first, true);
        expect(getTabster(window)).toBeNull();
        const recreated = initialize();
        expect(recreated.focusable.isVisible(action)).toBe(false);
    });

    it.each([false, "invalid", null])(
        "rejects unsupported runtime mode %s before creation or reuse",
        (mode) => {
            const invalidProps = { visibilityMode: mode };
            // @ts-expect-error Exercise callers that do not use TypeScript.
            expect(() => createTabster(window, invalidProps)).toThrow(
                "visibilityMode must be"
            );
            expect(getTabster(window)).toBeNull();
            const tabster = initialize("non-layout");
            // @ts-expect-error Exercise callers that do not use TypeScript.
            expect(() => createTabster(window, invalidProps)).toThrow(
                "visibilityMode must be"
            );
            disposeTabster(tabster);
            expect(getTabster(window)).toBeNull();
        }
    );
});

function DialogEquivalent({
    open,
    tabster,
    noEligibleAction = false,
}: {
    open: boolean;
    tabster: Types.Tabster;
    noEligibleAction?: boolean;
}): React.ReactElement | null {
    const surface = React.useRef<HTMLDivElement>(null);
    React.useLayoutEffect(() => {
        if (open && surface.current) {
            const target = tabster.focusable.findFirst({
                container: surface.current,
            });
            (target || surface.current).focus();
        }
    }, [open, tabster]);

    return open ? (
        <div role="dialog" tabIndex={-1} ref={surface}>
            <button disabled>Disabled</button>
            <button hidden>Hidden</button>
            {noEligibleAction ? null : <button id="action">Action</button>}
        </div>
    ) : null;
}

describe("Dialog-equivalent mounting and focus", () => {
    it.each([true, false])(
        "focuses the first eligible action (initially open: %s)",
        async (initiallyOpen) => {
            const tabster = initialize("non-layout");
            reactRoot = createRoot(container);
            await act(async () => {
                reactRoot?.render(
                    <DialogEquivalent open={initiallyOpen} tabster={tabster} />
                );
            });
            if (!initiallyOpen) {
                expect(container.querySelector('[role="dialog"]')).toBeNull();
                await act(async () => {
                    reactRoot?.render(
                        <DialogEquivalent open tabster={tabster} />
                    );
                });
            }
            const action = container.querySelector("#action");
            expect(action).not.toBeNull();
            expect(document.activeElement).toBe(action);
        }
    );

    it("keeps caller-owned surface fallback when no action qualifies", async () => {
        const tabster = initialize("non-layout");
        reactRoot = createRoot(container);
        await act(async () => {
            reactRoot?.render(
                <DialogEquivalent open noEligibleAction tabster={tabster} />
            );
        });
        const surface =
            container.querySelector<HTMLDivElement>('[role="dialog"]');
        expect(surface).not.toBeNull();
        expect(
            surface && tabster.focusable.findFirst({ container: surface })
        ).toBeNull();
        expect(
            surface && tabster.focusedElement.focusFirst({ container: surface })
        ).toBe(false);
        expect(document.activeElement).toBe(surface);
    });
});
