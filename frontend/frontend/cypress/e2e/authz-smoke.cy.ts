/// <reference types="cypress" />

describe("Auth + role protection (smoke)", () => {
  const LOGIN_URL = "/login";
  const EMP_URL   = "/dashboard";
  const MGR_URL   = "/manager";
  const ADM_URL   = "/admin";

  // Use seeded accounts from seed.ts
  const EMP_EMAIL    = "unit-employee@example.com";
  const EMP_PASS     = "secure123";
  const MGR_EMAIL    = "unit-manager@example.com";
  const MGR_PASS     = "secure123";
  const ADMIN_EMAIL  = "admin@example.com";
  const ADMIN_PASS   = "admin123";

  const login = (email: string, password: string) => {
    cy.visit(LOGIN_URL);
    cy.get('[data-cy="email"]').should("be.visible").clear().type(email, { delay: 0 });
    cy.get('[data-cy="password"]').should("be.visible").clear().type(password, { delay: 0 });
    cy.get('[data-cy="login-submit"]').first().click();
    cy.location("pathname", { timeout: 10000 }).should("not.include", LOGIN_URL);
  };

  const assertRedirectToLogin = (url: string) => {
    cy.clearCookies();
    cy.clearLocalStorage();
    cy.visit(url);
    cy.location("pathname", { timeout: 10000 }).should("include", LOGIN_URL);
  };

  it("blocks unauthenticated access to all dashboards", () => {
    assertRedirectToLogin(EMP_URL);
    assertRedirectToLogin(MGR_URL);
    assertRedirectToLogin(ADM_URL);
  });

  it("keeps manager logged in after refresh", () => {
    cy.clearCookies();
    cy.clearLocalStorage();
    login(MGR_EMAIL, MGR_PASS);
    cy.visit(MGR_URL);
    cy.get('[data-cy="mgr-wrap"]', { timeout: 10000 }).should("exist");
    cy.reload();
    cy.get('[data-cy="mgr-wrap"]', { timeout: 10000 }).should("exist");
  });

  it("prevents manager from accessing admin dashboard", () => {
    cy.clearCookies();
    cy.clearLocalStorage();
    login(MGR_EMAIL, MGR_PASS);
    cy.visit(ADM_URL);
    cy.location("pathname", { timeout: 10000 }).should("not.include", ADM_URL);
    cy.get("body").should("not.contain", "Admin Console");
  });

  it("prevents employee from accessing manager and admin dashboards", () => {
    cy.clearCookies();
    cy.clearLocalStorage();
    login(EMP_EMAIL, EMP_PASS);
    cy.visit(MGR_URL);
    cy.location("pathname", { timeout: 10000 }).should("not.include", MGR_URL);
    cy.visit(ADM_URL);
    cy.location("pathname", { timeout: 10000 }).should("not.include", ADM_URL);
  });

  it("shows error alert when manager pending API fails", () => {
    cy.clearCookies();
    cy.clearLocalStorage();
    login(MGR_EMAIL, MGR_PASS);
    cy.visit(MGR_URL);
    cy.intercept("GET", "**/api/leave-requests/pending*", {
      statusCode: 500,
      body: { error: "Forced error" },
    }).as("pendingFail");
    cy.get('[data-cy="mgr-nav-pending"]').click();
    cy.get('[data-cy="mgr-pending-refresh"]').click();
    cy.wait("@pendingFail");
    cy.get('[data-cy="mgr-alert-error"]', { timeout: 10000 }).should("exist");
  });

  it("clearing storage blocks admin access (logout equivalent)", () => {
    cy.clearCookies();
    cy.clearLocalStorage();
    login(ADMIN_EMAIL, ADMIN_PASS);
    cy.visit(ADM_URL);
    cy.get('[data-cy="adm-wrap"]', { timeout: 10000 }).should("exist");
    cy.clearCookies();
    cy.clearLocalStorage();
    cy.visit(ADM_URL);
    cy.location("pathname", { timeout: 10000 }).should("include", LOGIN_URL);
  });
});
