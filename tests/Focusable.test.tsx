/*!
 * Copyright (c) Microsoft Corporation. All rights reserved.
 * Licensed under the MIT License.
 */

import * as React from "react";
import { getTabsterAttribute } from "tabster";
import * as BroTest from "./utils/BroTest";

describe("Focusable", () => {
    beforeEach(async () => {
        await BroTest.bootstrapTabsterPage({
            mover: true,
            groupper: true,
            modalizer: true,
        });
    });

    describe("aria-disabled", () => {
        it("should allow aria-disabled elements to be focused", async () => {
            await new BroTest.BroTest(
                <div {...getTabsterAttribute({ root: {} })}>
                    <button aria-disabled="true">Button1</button>
                </div>
            )
                .pressTab()
                .activeElement((el) => {
                    expect(el?.textContent).toEqual("Button1");
                });
        });
    });

    describe("aria-hidden", () => {
        it("should allow aria-hidden elements to be focused", async () => {
            await new BroTest.BroTest(
                <div {...getTabsterAttribute({ root: {} })}>
                    <button aria-hidden="true">Button1</button>
                    <button>Button2</button>
                </div>
            )
                .pressTab()
                .activeElement((el) => {
                    expect(el?.textContent).toEqual("Button1");
                })
                .pressTab()
                .activeElement((el) => {
                    expect(el?.textContent).toEqual("Button2");
                })
                .pressTab(true)
                .activeElement((el) => {
                    expect(el?.textContent).toEqual("Button1");
                });
        });
    });

    describe("findAll()", () => {
        let broTest: BroTest.BroTest;

        beforeEach(async () => {
            broTest = new BroTest.BroTest(
                <div {...getTabsterAttribute({ root: {} })}>
                    <button aria-hidden="true">Button1</button>
                    <button>Button2</button>
                    <div {...getTabsterAttribute({ mover: {} })}>
                        <button>Button3</button>
                        <div {...getTabsterAttribute({ groupper: {} })}>
                            <button>Button4</button>
                            <button>Button5</button>
                        </div>
                        <div
                            id="groupper"
                            tabIndex={0}
                            {...getTabsterAttribute({ groupper: {} })}
                        >
                            <button>Button6</button>
                            <div {...getTabsterAttribute({ mover: {} })}>
                                <button>Button7</button>
                                <div
                                    {...getTabsterAttribute({
                                        groupper: {},
                                    })}
                                >
                                    <button id="button8">Button8</button>
                                    <button>Button9</button>
                                </div>
                                <div
                                    tabIndex={0}
                                    {...getTabsterAttribute({
                                        groupper: {},
                                    })}
                                >
                                    <button>Button10</button>
                                    <button>Button11</button>
                                </div>
                            </div>
                            <button>Button12</button>
                        </div>
                        <button>Button13</button>
                    </div>
                </div>
            );
        });

        it("should return proper elements when findAll() is called", async () => {
            await broTest
                .eval(() => {
                    return getTabsterTestVariables()
                        .core?.focusable.findAll({ container: document.body })
                        .map((el) => el.textContent);
                })
                .check((evalRet: string[]) => {
                    expect(evalRet).toEqual([
                        "Button2",
                        "Button3",
                        "Button4",
                        "Button6Button7Button8Button9Button10Button11Button12",
                        "Button13",
                    ]);
                })
                .eval(() => {
                    const container =
                        getTabsterTestVariables().dom?.getElementById(
                            document,
                            "groupper"
                        );

                    return container
                        ? getTabsterTestVariables()
                              .core?.focusable.findAll({ container })
                              .map((el) => el.textContent)
                        : [];
                })
                .check((evalRet: string[]) => {
                    expect(evalRet).toEqual([
                        "Button6",
                        "Button7",
                        "Button8",
                        "Button10Button11",
                        "Button12",
                    ]);
                });
        });

        it("should call callback when finding focusable elements", async () => {
            await broTest
                .eval(() => {
                    const ret: (string | null)[] = [];
                    const found = getTabsterTestVariables()
                        .core?.focusable.findAll({
                            container: document.body,
                            onElement: (el) => {
                                ret.push(el.textContent);
                                return true;
                            },
                        })
                        .map((el) => el.textContent);

                    return [found, ret];
                })
                .check((evalRet: string[]) => {
                    const expected = [
                        "Button2",
                        "Button3",
                        "Button4",
                        "Button6Button7Button8Button9Button10Button11Button12",
                        "Button13",
                    ];
                    expect(evalRet).toEqual([expected, expected]);
                });
        });

        it("should call callback when finding focusable elements in backward direction", async () => {
            await broTest
                .eval(() => {
                    const ret: (string | null)[] = [];
                    const found = getTabsterTestVariables()
                        .core?.focusable.findAll({
                            container: document.body,
                            isBackward: true,
                            onElement: (el) => {
                                ret.push(el.textContent);
                                return true;
                            },
                        })
                        .map((el) => el.textContent);

                    return [found, ret];
                })
                .check((evalRet: string[]) => {
                    const expected = [
                        "Button13",
                        "Button6Button7Button8Button9Button10Button11Button12",
                        "Button4",
                        "Button3",
                        "Button2",
                    ];
                    expect(evalRet).toEqual([expected, expected]);
                });
        });

        it("should call callback when finding focusable elements within a container", async () => {
            await broTest
                .eval(() => {
                    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
                    const container =
                        getTabsterTestVariables().dom!.getElementById(
                            document,
                            "groupper"
                        )!;
                    const ret: (string | null)[] = [];
                    const found = getTabsterTestVariables()
                        .core?.focusable.findAll({
                            container,
                            onElement: (el) => {
                                ret.push(el.textContent);
                                return true;
                            },
                        })
                        .map((el) => el.textContent);

                    return [found, ret];
                })
                .check((evalRet: string[]) => {
                    const expected = [
                        "Button6",
                        "Button7",
                        "Button8",
                        "Button10Button11",
                        "Button12",
                    ];
                    expect(evalRet).toEqual([expected, expected]);
                });
        });

        it("should call callback when finding focusable elements in backward direction within a container", async () => {
            await broTest
                .eval(() => {
                    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
                    const container =
                        getTabsterTestVariables().dom!.getElementById(
                            document,
                            "groupper"
                        )!;
                    const ret: (string | null)[] = [];
                    const found = getTabsterTestVariables()
                        .core?.focusable.findAll({
                            container,
                            isBackward: true,
                            onElement: (el) => {
                                ret.push(el.textContent);
                                return true;
                            },
                        })
                        .map((el) => el.textContent);

                    return [found, ret];
                })
                .check((evalRet: string[]) => {
                    const expected = [
                        "Button12",
                        "Button10Button11",
                        "Button8",
                        "Button7",
                        "Button6",
                    ];
                    expect(evalRet).toEqual([expected, expected]);
                });
        });

        it("should call callback when finding focusable elements within a container from a certain element", async () => {
            await broTest
                .eval(() => {
                    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
                    const container =
                        getTabsterTestVariables().dom!.getElementById(
                            document,
                            "groupper"
                        )!;
                    const from = getTabsterTestVariables().dom?.getElementById(
                        document,
                        "button8"
                    );
                    const ret: (string | null)[] = [];
                    const found = getTabsterTestVariables()
                        .core?.focusable.findAll({
                            container,
                            currentElement: from || undefined,
                            onElement: (el) => {
                                ret.push(el.textContent);
                                return true;
                            },
                        })
                        .map((el) => el.textContent);

                    return [found, ret];
                })
                .check((evalRet: string[]) => {
                    const expected = ["Button10Button11", "Button12"];
                    expect(evalRet).toEqual([expected, expected]);
                });
        });

        it("should call callback when finding focusable elements in backward direction within a container from a certain element", async () => {
            await broTest
                .eval(() => {
                    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
                    const container =
                        getTabsterTestVariables().dom!.getElementById(
                            document,
                            "groupper"
                        )!;
                    const from = getTabsterTestVariables().dom?.getElementById(
                        document,
                        "button8"
                    );
                    const ret: (string | null)[] = [];
                    const found = getTabsterTestVariables()
                        .core?.focusable.findAll({
                            container,
                            currentElement: from || undefined,
                            isBackward: true,
                            onElement: (el) => {
                                ret.push(el.textContent);
                                return true;
                            },
                        })
                        .map((el) => el.textContent);

                    return [found, ret];
                })
                .check((evalRet: string[]) => {
                    const expected = ["Button7", "Button6"];
                    expect(evalRet).toEqual([expected, expected]);
                });
        });

        it("should stop search if the callback returns false", async () => {
            await broTest
                .eval(() => {
                    const ret: (string | null)[] = [];
                    let counter = 0;
                    const found = getTabsterTestVariables()
                        .core?.focusable.findAll({
                            container: document.body,
                            isBackward: true,
                            onElement: (el) => {
                                counter++;
                                ret.push(el.textContent);
                                return counter < 2;
                            },
                        })
                        .map((el) => el.textContent);

                    return [found, ret];
                })
                .check((evalRet: string[]) => {
                    const expected = [
                        "Button13",
                        "Button6Button7Button8Button9Button10Button11Button12",
                    ];
                    expect(evalRet).toEqual([expected, expected]);
                });
        });
    });

    describe("find*() with modalizers", () => {
        let broTest: BroTest.BroTest;

        beforeEach(async () => {
            broTest = new BroTest.BroTest(
                <div {...getTabsterAttribute({ root: {} })}>
                    <div>
                        <button id="button1">Button1</button>
                        <button>Button2</button>
                    </div>
                    <div
                        id="modalizer"
                        {...getTabsterAttribute({
                            modalizer: { id: "ololo" },
                        })}
                    >
                        <button id="modal-button-1">ModalButton1</button>
                        <button>ModalButton2</button>
                    </div>
                    <div
                        id="modalizer2"
                        {...getTabsterAttribute({
                            modalizer: { id: "ololo2" },
                        })}
                    >
                        <button id="modal-button-3">ModalButton3</button>
                        <button>ModalButton4</button>
                    </div>
                    <div>
                        <button>Button3</button>
                        <button>Button4</button>
                    </div>
                </div>
            );
        });

        it("should return proper elements when findAll() is called", async () => {
            await broTest
                .eval(() => {
                    return getTabsterTestVariables()
                        .core?.focusable.findAll({ container: document.body })
                        .map((el) => el.textContent);
                })
                .check((evalRet: string[]) => {
                    expect(evalRet).toEqual([
                        "Button1",
                        "Button2",
                        "Button3",
                        "Button4",
                    ]);
                })
                .eval(() => {
                    const container =
                        getTabsterTestVariables().dom?.getElementById(
                            document,
                            "modalizer"
                        );
                    return (
                        container &&
                        getTabsterTestVariables()
                            .core?.focusable.findAll({
                                container,
                            })
                            .map((el) => el.textContent)
                    );
                })
                .check((evalRet: string[]) => {
                    expect(evalRet).toEqual(["ModalButton1", "ModalButton2"]);
                })
                .eval(() => {
                    const container =
                        getTabsterTestVariables().dom?.getElementById(
                            document,
                            "modalizer2"
                        );
                    return (
                        container &&
                        getTabsterTestVariables()
                            .core?.focusable.findAll({
                                container,
                            })
                            .map((el) => el.textContent)
                    );
                })
                .check((evalRet: string[]) => {
                    expect(evalRet).toEqual(["ModalButton3", "ModalButton4"]);
                })
                .focusElement("#modal-button-1")
                .activeElement((el) =>
                    expect(el?.textContent).toEqual("ModalButton1")
                )
                .eval(() => {
                    return getTabsterTestVariables()
                        .core?.focusable.findAll({ container: document.body })
                        .map((el) => el.textContent);
                })
                .check((evalRet: string[]) => {
                    expect(evalRet).toEqual([
                        "Button1",
                        "Button2",
                        "Button3",
                        "Button4",
                    ]);
                })
                .eval(() => {
                    return getTabsterTestVariables()
                        .core?.focusable.findAll({
                            container: document.body,
                            useActiveModalizer: true,
                        })
                        .map((el) => el.textContent);
                })
                .check((evalRet: string[]) => {
                    expect(evalRet).toEqual(["ModalButton1", "ModalButton2"]);
                });
        });
    });

    describe("isVisible", () => {
        it.each(["layout", "non-layout"] as const)(
            "discovers and focuses ordinary DOM actions with %s policy",
            async (visibilityMode) => {
                await new BroTest.BroTest(
                    <div {...getTabsterAttribute({ root: {} })}>
                        <div id="surface" role="dialog" tabIndex={-1}>
                            <button disabled>Disabled</button>
                            <button hidden>Hidden</button>
                            <div tabIndex={0} style={{ visibility: "hidden" }}>
                                <button
                                    id="action"
                                    style={{ visibility: "visible" }}
                                >
                                    Action
                                </button>
                            </div>
                        </div>
                    </div>
                )
                    .eval((mode) => {
                        const vars = getTabsterTestVariables();
                        if (
                            !vars.core ||
                            !vars.createTabster ||
                            !vars.disposeTabster
                        ) {
                            throw new Error("Missing Tabster test APIs.");
                        }
                        if (mode === "non-layout") {
                            const { controlTab, rootDummyInputs } =
                                vars.core.core;
                            vars.disposeTabster(vars.core, true);
                            vars.core = vars.createTabster(window, {
                                visibilityMode: mode,
                                controlTab,
                                rootDummyInputs,
                            });
                        }
                        const surface = vars.dom?.getElementById(
                            document,
                            "surface"
                        );
                        const action = vars.dom?.getElementById(
                            document,
                            "action"
                        );
                        if (!surface || !action) {
                            throw new Error("Missing focus fixture.");
                        }
                        const first = vars.core.focusable.findFirst({
                            container: surface,
                        });
                        const focused = vars.core.focusedElement.focusFirst({
                            container: surface,
                        });
                        surface.hidden = true;
                        const hidden = vars.core.focusable.findFirst({
                            container: surface,
                        });
                        surface.hidden = false;
                        action.blur();
                        const reopened = vars.core.focusedElement.focusFirst({
                            container: surface,
                        });
                        return {
                            first: first === action,
                            focused,
                            hidden,
                            reopened,
                            active:
                                vars.dom?.getActiveElement(document) === action,
                        };
                    }, visibilityMode)
                    .check((result) => {
                        expect(result).toEqual({
                            first: true,
                            focused: true,
                            hidden: null,
                            reopened: true,
                            active: true,
                        });
                    });
            }
        );

        it("should correctly detect visibility for position:fixed elements", async () => {
            await new BroTest.BroTest(
                <div {...getTabsterAttribute({ root: {} })}>
                    <button
                        style={{
                            position: "fixed",
                            width: 100,
                            height: 50,
                        }}
                        id="button"
                    >
                        Button1
                    </button>
                </div>
            )
                .eval(() => {
                    const vars = getTabsterTestVariables();
                    const button = vars.dom?.getElementById(document, "button");
                    return button && vars.core?.focusable.isVisible(button);
                })
                .check((isVisible: boolean) => {
                    expect(isVisible).toEqual(true);
                });
        });
    });

    describe("CSS styles affecting focusability", () => {
        it("should ignore elements with display:none or visibility:hidden", async () => {
            await new BroTest.BroTest(
                <div {...getTabsterAttribute({ root: {} })}>
                    <div style={{ display: "none" }}>
                        <button>Button1</button>
                    </div>
                    <button style={{ display: "none" }}>Button2</button>
                    <div style={{ visibility: "hidden" }}>
                        <button>Button3</button>
                    </div>
                    <button style={{ visibility: "hidden" }}>Button4</button>
                    <button>Button5</button>
                </div>
            )
                .eval(() => {
                    return getTabsterTestVariables()
                        .core?.focusable.findAll({ container: document.body })
                        .map((el) => el.textContent);
                })
                .check((evalRet: string[]) => {
                    expect(evalRet).toEqual(["Button5"]);
                });
        });
        it("should handle hidden fixed elements", async () => {
            await new BroTest.BroTest(
                <div {...getTabsterAttribute({ root: {} })}>
                    <button style={{ position: "fixed", display: "none" }}>
                        Button1
                    </button>
                    <div style={{ position: "fixed", display: "none" }}>
                        <button>Button2</button>
                    </div>
                    <div style={{ display: "none" }}>
                        <button style={{ position: "fixed" }}>Button3</button>
                    </div>
                    <button style={{ position: "fixed", visibility: "hidden" }}>
                        Button4
                    </button>
                    <div style={{ position: "fixed", visibility: "hidden" }}>
                        <button>Button5</button>
                    </div>
                    <div style={{ visibility: "hidden" }}>
                        <button style={{ position: "fixed" }}>Button6</button>
                    </div>
                    <div style={{ visibility: "hidden" }}>
                        <div>
                            <button style={{ position: "fixed" }}>
                                Button6
                            </button>
                        </div>
                    </div>
                    <button>Button7</button>
                </div>
            )
                .eval(() => {
                    return getTabsterTestVariables()
                        .core?.focusable.findAll({ container: document.body })
                        .map((el) => el.textContent);
                })
                .check((evalRet: string[]) => {
                    expect(evalRet).toEqual(["Button7"]);
                });
        });
    });

    describe("Tabbing through disabled elements", () => {
        it("should properly tab past the disabled element", async () => {
            await new BroTest.BroTest(
                <div {...getTabsterAttribute({ root: {} })}>
                    <button tabIndex={0}>Button1</button>
                    <button tabIndex={0}>Button2</button>
                    <button disabled tabIndex={0}>
                        Button3
                    </button>
                    <div tabIndex={0}>Button4</div>
                    <div id="div-with-disabled" tabIndex={0}>
                        Button5
                    </div>
                    <button tabIndex={0}>Button6</button>
                </div>
            )
                .eval(() => {
                    // Setting disabled attribute on an element that doesn't support it natively,
                    // to make sure it is not affecting the behaviour.
                    getTabsterTestVariables()
                        .dom?.getElementById(document, "div-with-disabled")
                        ?.setAttribute("disabled", "disabled");
                })
                .pressTab()
                .activeElement((el) => {
                    expect(el?.textContent).toEqual("Button1");
                })
                .pressTab()
                .activeElement((el) => {
                    expect(el?.textContent).toEqual("Button2");
                })
                .pressTab()
                .activeElement((el) => {
                    expect(el?.textContent).toEqual("Button4");
                })
                .pressTab()
                .activeElement((el) => {
                    expect(el?.textContent).toEqual("Button5");
                    expect(el?.attributes.disabled).toEqual("disabled");
                })
                .pressTab()
                .activeElement((el) => {
                    expect(el?.textContent).toEqual("Button6");
                })
                .pressTab()
                .activeElement((el) => expect(el).toBeNull())
                .pressTab()
                .activeElement((el) => {
                    expect(el?.textContent).toEqual("Button1");
                })
                .pressTab(true)
                .activeElement((el) => expect(el).toBeNull())
                .pressTab(true)
                .activeElement((el) => {
                    expect(el?.textContent).toEqual("Button6");
                })
                .pressTab(true)
                .activeElement((el) => {
                    expect(el?.textContent).toEqual("Button5");
                })
                .pressTab(true)
                .activeElement((el) => {
                    expect(el?.textContent).toEqual("Button4");
                })
                .pressTab(true)
                .activeElement((el) => {
                    expect(el?.textContent).toEqual("Button2");
                })
                .pressTab(true)
                .activeElement((el) => {
                    expect(el?.textContent).toEqual("Button1");
                });
        });

        it("should properly handle the disabled state inherited from the parent <fieldset>", async () => {
            await new BroTest.BroTest(
                <div {...getTabsterAttribute({ root: {} })}>
                    <button tabIndex={0}>Button1</button>
                    <fieldset disabled>
                        <button tabIndex={0}>Button2</button>
                        <div tabIndex={0}>Button3</div>
                        <button tabIndex={0}>Button4</button>
                    </fieldset>
                    <button tabIndex={0}>Button5</button>
                </div>
            )
                .pressTab()
                .activeElement((el) => {
                    expect(el?.textContent).toEqual("Button1");
                })
                .pressTab()
                .activeElement((el) => {
                    expect(el?.textContent).toEqual("Button3");
                })
                .pressTab()
                .activeElement((el) => {
                    expect(el?.textContent).toEqual("Button5");
                })
                .pressTab()
                .activeElement((el) => expect(el).toBeNull())
                .pressTab()
                .activeElement((el) => {
                    expect(el?.textContent).toEqual("Button1");
                })
                .pressTab(true)
                .activeElement((el) => expect(el).toBeNull())
                .pressTab(true)
                .activeElement((el) => {
                    expect(el?.textContent).toEqual("Button5");
                })
                .pressTab(true)
                .activeElement((el) => {
                    expect(el?.textContent).toEqual("Button3");
                })
                .pressTab(true)
                .activeElement((el) => {
                    expect(el?.textContent).toEqual("Button1");
                });
        });
    });
});
