/*!
 * Copyright (c) Microsoft Corporation. All rights reserved.
 * Licensed under the MIT License.
 */

module.exports = {
    rootDir: ".",
    roots: ["<rootDir>/src", "<rootDir>/tests/dom"],
    testEnvironment: "jsdom",
    testMatch: ["<rootDir>/tests/dom/**/*.test.tsx"],
    transform: {
        "^.+\\.tsx?$": ["babel-jest", { configFile: "./babel.config.cjs" }],
    },
    moduleNameMapper: {
        "^(\\.{1,2}/.*)\\.js$": "$1",
        "^tabster$": "<rootDir>/src/index.ts",
    },
    globals: {
        __DEV__: true,
        __VERSION__: "0.0.0",
        IS_REACT_ACT_ENVIRONMENT: true,
    },
};
