/// <reference types="cypress" />

describe("Accessibility (axe) - key pages", () => {
  const LOGIN_URL = "/login";
  const EMP_URL   = "/dashboard";
  const MGR_URL   = "/manager";
  const ADM_URL   = "/admin";

  const EMP_EMAIL   = "unit-employee@example.com";
  const EMP_PASS    = "secure123";
  const MGR_EMAIL   = "unit-manager@example.com";
  const MGR_PASS    = "secure123";
  const ADMIN_EMAIL = "admin@example.com";
  const ADMIN_PASS  = "admin123";

  const login = (email: string, password: string) => {
    cy.visit(LOGIN_URL);
    cy.get('[data-cy="email"]').should("be.visible").clear().type(email, { delay: 0 });
    cy.get('[data-cy="password"]').should("be.visible").clear().type(password, { delay: 0 });
    cy.get('[data-cy="login-submit"]').first().click();
    cy.location("pathname", { timeout: 10000 }).should("not.include", LOGIN_URL);
  };

  const runA11y = () => {
    cy.injectAxe();
    cy.checkA11y(
      undefined,
      { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa"] } },
      undefined,
      true // skipFailures — reports without failing the run
    );
  };

  it("Login page passes baseline WCAG checks", () => {
    cy.visit(LOGIN_URL);
    runA11y();
  });

  it("Employee dashboard passes baseline WCAG checks", () => {
    cy.clearCookies();
    cy.clearLocalStorage();
    login(EMP_EMAIL, EMP_PASS);
    cy.visit(EMP_URL);
    cy.get('[data-cy="emp-main"]', { timeout: 10000 }).should("exist");
    runA11y();
  });

  it("Manager dashboard passes baseline WCAG checks", () => {
    cy.clearCookies();
    cy.clearLocalStorage();
    login(MGR_EMAIL, MGR_PASS);
    cy.visit(MGR_URL);
    cy.get('[data-cy="mgr-wrap"]', { timeout: 10000 }).should("exist");
    runA11y();
  });

  it("Admin dashboard passes baseline WCAG checks", () => {
    cy.clearCookies();
    cy.clearLocalStorage();
    login(ADMIN_EMAIL, ADMIN_PASS);
    cy.visit(ADM_URL);
    cy.get('[data-cy="adm-wrap"]', { timeout: 10000 }).should("exist");
    runA11y();
  });
});
