import type { Config } from "jest";

/**
 * Configuración de Jest para las pruebas unitarias del proyecto.
 */
const config: Config = {
  preset: "ts-jest",
  testEnvironment: "node",
  roots: ["<rootDir>/src", "<rootDir>/test"],
  testRegex: ".*\\.(spec|e2e-spec)\\.ts$",
  moduleFileExtensions: ["js", "json", "ts"],
  collectCoverageFrom: ["src/**/*.ts", "!src/main.ts", "!src/**/*.spec.ts"],
  coverageDirectory: "<rootDir>/coverage",
  clearMocks: true,
};

export default config;
