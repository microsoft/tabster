/*!
 * Copyright (c) Microsoft Corporation. All rights reserved.
 * Licensed under the MIT License.
 */

import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { after, test } from "node:test";
import { JSDOM } from "jsdom";

const environment = new JSDOM("<!doctype html><body></body>", {
    pretendToBeVisual: true,
});
const win = environment.window;
const names = [
    "window",
    "document",
    "Node",
    "NodeFilter",
    "Element",
    "HTMLElement",
    "MutationObserver",
    "Event",
    "CustomEvent",
    "FocusEvent",
];
const descriptors = new Map();
for (const name of names) {
    descriptors.set(name, Object.getOwnPropertyDescriptor(globalThis, name));
    Object.defineProperty(globalThis, name, {
        configurable: true,
        value: win[name],
    });
}
after(() => {
    environment.window.close();
    for (const [name, descriptor] of descriptors) {
        if (descriptor) {
            Object.defineProperty(globalThis, name, descriptor);
        } else {
            delete globalThis[name];
        }
    }
});

const require = createRequire(import.meta.url);
for (const format of ["esm", "cjs"]) {
    test(`${format} discovers and focuses with the emitted policy and lifetime guards`, async () => {
        const api =
            format === "esm"
                ? await import("../../dist/esm/index.js")
                : require("../../dist/cjs/index.cjs");
        const container = win.document.createElement("div");
        const hidden = win.document.createElement("button");
        hidden.hidden = true;
        const disabled = win.document.createElement("button");
        disabled.disabled = true;
        const action = win.document.createElement("button");
        container.append(hidden, disabled, action);
        win.document.body.appendChild(container);

        let tabster = api.createTabster(win, {
            autoRoot: {},
            controlTab: false,
            visibilityMode: "non-layout",
        });
        try {
            api.getInternal(tabster).resumeObserver(true);
            assert.equal(action.offsetParent, null);
            assert.equal(tabster.focusable.findFirst({ container }), action);
            assert.equal(
                tabster.focusedElement.focusFirst({ container }),
                true
            );
            assert.equal(win.document.activeElement, action);
            const reused = api.createTabster(win);
            assert.equal(reused.focusable, tabster.focusable);
            assert.throws(
                () => api.createTabster(win, { visibilityMode: "layout" }),
                /visibilityMode cannot change/
            );
            api.disposeTabster(reused);
            api.disposeTabster(tabster);
            assert.equal(api.getTabster(win), null);
            tabster = api.createTabster(win, {
                autoRoot: {},
                controlTab: false,
            });
            api.getInternal(tabster).resumeObserver(true);
            assert.equal(tabster.focusable.findFirst({ container }), null);
            assert.equal(tabster.focusedElement.focus(action), false);
        } finally {
            const current = api.getTabster(win);
            if (current) {
                api.disposeTabster(current, true);
            }
            container.remove();
        }
    });
}
