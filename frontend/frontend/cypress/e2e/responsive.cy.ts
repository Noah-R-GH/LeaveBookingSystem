/// <reference types="cypress" />

describe("Responsive UI (viewport checks)", () => {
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

  it("Login page renders on mobile and inputs are usable", () => {
    cy.viewport("iphone-x");
    cy.visit(LOGIN_URL);
    cy.get('[data-cy="email"]').should("be.visible");
    cy.get('[data-cy="password"]').should("be.visible");
    cy.get('[data-cy="login-submit"]').should("be.visible");
  });

  it("Manager dashboard switches to mobile nav on small screens", () => {
    cy.viewport("iphone-x");
    cy.clearCookies();
    cy.clearLocalStorage();
    login(MGR_EMAIL, MGR_PASS);
    cy.visit(MGR_URL);
    cy.get(".mgr-mobileBar", { timeout: 10000 }).should("be.visible");
    cy.get(".mgr-sideDesktop").should("not.be.visible");
  });

  it("Manager dashboard shows desktop layout on wide screens", () => {
    cy.viewport(1280, 800);
    cy.clearCookies();
    cy.clearLocalStorage();
    login(MGR_EMAIL, MGR_PASS);
    cy.visit(MGR_URL);
    cy.get(".mgr-head", { timeout: 10000 }).should("be.visible");
    cy.get(".mgr-sideDesktop").should("be.visible");
    cy.get(".mgr-mobileBar").should("not.be.visible");
  });

  it("Employee dashboard renders on mobile without crashing", () => {
    cy.viewport("iphone-x");
    cy.clearCookies();
    cy.clearLocalStorage();
    login(EMP_EMAIL, EMP_PASS);
    cy.visit(EMP_URL);
    cy.get('[data-cy="emp-main"]', { timeout: 10000 }).should("exist");
  });

  it("Admin dashboard renders on tablet viewport without crashing", () => {
    cy.viewport("ipad-2");
    cy.clearCookies();
    cy.clearLocalStorage();
    login(ADMIN_EMAIL, ADMIN_PASS);
    cy.visit(ADM_URL);
    cy.get('[data-cy="adm-wrap"]', { timeout: 10000 }).should("exist");
  });
});
