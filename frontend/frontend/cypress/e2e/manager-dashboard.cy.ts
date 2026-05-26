/// <reference types="cypress" />

describe("Manager dashboard", () => {
  const LOGIN_URL    = "/login";
  const DASHBOARD    = "/manager";
  const MGR_EMAIL    = "unit-manager@example.com";
  const MGR_PASSWORD = "secure123";

  const loginAsManager = () => {
    cy.visit(LOGIN_URL);
    cy.get('[data-cy="email"]').should("be.visible").clear().type(MGR_EMAIL, { delay: 0 });
    cy.get('[data-cy="password"]').should("be.visible").clear().type(MGR_PASSWORD, { delay: 0 });
    cy.get('[data-cy="login-submit"]').click();
    cy.location("pathname", { timeout: 10000 }).should("not.include", LOGIN_URL);
  };

  beforeEach(() => {
    cy.clearCookies();
    cy.clearLocalStorage();
    loginAsManager();
    cy.visit(DASHBOARD);
    cy.get('[data-cy="mgr-wrap"]', { timeout: 10000 }).should("exist");
  });

  it("renders shell and nav", () => {
    cy.get('[data-cy="mgr-sidenav"]').should("exist");
    cy.get('[data-cy="mgr-brand"]').should("exist");
    cy.get('[data-cy="mgr-nav"]').should("exist");
    cy.get('[data-cy="mgr-nav-team"]').should("exist");
    cy.get('[data-cy="mgr-nav-pending"]').should("exist");
    cy.get('[data-cy="mgr-nav-actions"]').should("exist");
    cy.get('[data-cy="mgr-nav-reports"]').should("exist");
  });

  it("team tab: loads team table", () => {
    cy.get('[data-cy="mgr-nav-team"]').click();
    cy.get('[data-cy="mgr-tab-team"]').should("exist");
    cy.get('[data-cy="mgr-team-table"]').should("exist");
    cy.get('[data-cy="mgr-select-employee"]').should("exist");

    cy.get('[data-cy="mgr-select-employee"]').then(($sel) => {
      const opts = $sel.find("option").toArray();
      if (opts.length <= 1) {
        cy.get('[data-cy="mgr-team-empty"]').should("exist");
        return;
      }
      const firstValue = (opts[1] as HTMLOptionElement).value;
      cy.wrap($sel).select(firstValue);
      cy.get('[data-cy="mgr-selected-employee-name"]', { timeout: 10000 }).should("not.contain", "-");
    });
  });

  it("pending tab: shows table and rows or empty state", () => {
    cy.get('[data-cy="mgr-nav-pending"]').click();
    cy.get('[data-cy="mgr-tab-pending"]').should("exist");
    cy.get('[data-cy="mgr-pending-table"]').should("exist");

    cy.get("body").then(($body) => {
      if ($body.find('[data-cy="mgr-pending-row"]').length) {
        cy.get('[data-cy="mgr-pending-row"]').first().within(() => {
          cy.get('[data-cy="mgr-pending-request-id"]').should("exist");
          cy.get('[data-cy="mgr-pending-employee-id"]').should("exist");
          cy.get('[data-cy="mgr-pending-status"]').should("exist");
        });
      } else {
        cy.get('[data-cy="mgr-pending-empty"]').should("exist");
      }
    });
  });

  it("actions tab: approve and reject forms exist with inputs", () => {
    cy.get('[data-cy="mgr-nav-actions"]').click();
    cy.get('[data-cy="mgr-tab-actions"]').should("exist");
    cy.get('[data-cy="mgr-action-approve"]').should("exist");
    cy.get('[data-cy="mgr-approve-form"]').should("exist");
    cy.get('[data-cy="mgr-approve-id"]').should("exist");
    cy.get('[data-cy="mgr-approve-submit"]').should("exist");
    cy.get('[data-cy="mgr-action-reject"]').should("exist");
    cy.get('[data-cy="mgr-reject-form"]').should("exist");
    cy.get('[data-cy="mgr-reject-id"]').should("exist");
    cy.get('[data-cy="mgr-reject-reason"]').should("exist");
    cy.get('[data-cy="mgr-reject-submit"]').should("exist");
  });

  it("actions: shows error alert when approve submitted with empty id", () => {
    cy.get('[data-cy="mgr-nav-actions"]').click();
    cy.get('[data-cy="mgr-approve-id"]').clear();
    cy.get('[data-cy="mgr-approve-submit"]').click();
    cy.get('[data-cy="mgr-alert-error"]', { timeout: 10000 }).should("exist");
  });

  it("actions: shows error alert when reject submitted with empty id", () => {
    cy.get('[data-cy="mgr-nav-actions"]').click();
    cy.get('[data-cy="mgr-reject-id"]').clear();
    cy.get('[data-cy="mgr-reject-submit"]').click();
    cy.get('[data-cy="mgr-alert-error"]', { timeout: 10000 }).should("exist");
  });

  it("reports tab: loads pending summary and upcoming leaves", () => {
    cy.get('[data-cy="mgr-nav-reports"]').click();
    cy.get('[data-cy="mgr-tab-reports"]').should("exist");

    cy.get('[data-cy="mgr-reports-load-pending-summary"]').click();
    cy.get("body").then(($body) => {
      if ($body.find('[data-cy="mgr-report-pending-row"]').length) {
        cy.get('[data-cy="mgr-report-pending-row"]').first().within(() => {
          cy.get('[data-cy="mgr-report-pending-employee"]').should("exist");
          cy.get('[data-cy="mgr-report-pending-count"]').should("exist");
        });
      } else {
        cy.get('[data-cy="mgr-report-pending-empty"]').should("exist");
      }
    });

    cy.get('[data-cy="mgr-reports-load-upcoming"]').click();
    cy.get("body").then(($body) => {
      if ($body.find('[data-cy="mgr-report-upcoming-row"]').length) {
        cy.get('[data-cy="mgr-report-upcoming-row"]').first().within(() => {
          cy.get('[data-cy="mgr-report-upcoming-employee"]').should("exist");
          cy.get('[data-cy="mgr-report-upcoming-start"]').should("exist");
          cy.get('[data-cy="mgr-report-upcoming-end"]').should("exist");
        });
      } else {
        cy.get('[data-cy="mgr-report-upcoming-empty"]').should("exist");
      }
    });
  });

  it("optional: approve first pending request if one exists", () => {
    cy.get('[data-cy="mgr-nav-pending"]').click();
    cy.get("body").then(($body) => {
      if (!$body.find('[data-cy="mgr-pending-row"]').length) {
        cy.log("No pending requests — skipping");
        return;
      }
      cy.get('[data-cy="mgr-pending-row"]').first()
        .find('[data-cy="mgr-pending-request-id"]')
        .invoke("text")
        .then((txt) => {
          const id = txt.trim();
          expect(id).to.match(/^\d+$/);
          cy.get('[data-cy="mgr-nav-actions"]').click();
          cy.get('[data-cy="mgr-approve-id"]').clear().type(id);
          cy.get('[data-cy="mgr-approve-submit"]').click();
          cy.get("body").then(($b) => {
            const ok  = $b.find('[data-cy="mgr-alert-success"]').length > 0;
            const err = $b.find('[data-cy="mgr-alert-error"]').length > 0;
            expect(ok || err).to.eq(true);
          });
        });
    });
  });
});
